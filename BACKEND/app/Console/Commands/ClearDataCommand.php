<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Services\EmployeeService;
use App\Services\ReceiptService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;

class ClearDataCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'km100:clear-data
                            {--force : Skip the confirmation question (use with care)}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Delete all receipt records, tickets, receipt images, and seeded test employee accounts (keeps admin accounts)';

    /**
     * Seeded test employee accounts created by EmployeeUserSeeder.
     */
    protected const TEST_EMPLOYEE_EMAILS = [
        'knoahmari@km100.ph',
        'redgoose@km100.ph',
        'petc@km100.ph',
    ];

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $connection = config('database.default');
        $database = config("database.connections.{$connection}.database");

        $this->line('Database connection: ' . $connection);
        $this->line('Database name: ' . $database);
        $this->newLine();

        $receiptTables = ReceiptService::ALL_TABLES;
        $existingReceiptTables = array_values(array_filter(
            $receiptTables,
            fn (string $table) => Schema::hasTable($table)
        ));

        $this->info('Current rows to delete:');
        foreach ($existingReceiptTables as $table) {
            $this->line(sprintf('  %-36s %d', $table, DB::table($table)->count()));
        }
        $this->line(sprintf('  %-36s %d', 'tickets', Schema::hasTable('tickets') ? DB::table('tickets')->count() : 0));
        $this->line(sprintf('  %-36s %d', 'test employee accounts', $this->testEmployeeQuery()->count()));
        $this->newLine();

        if (!$this->option('force')) {
            $this->warn('This will permanently delete the rows above, their stored receipt images, and the seeded test employee accounts.');
            $this->warn('Admin accounts stay in the database.');
            if (!$this->confirm('Continue?', false)) {
                $this->warn('Aborted. Nothing was deleted.');
                return 1;
            }
        }

        $files = [];
        foreach ($existingReceiptTables as $table) {
            $paths = DB::table($table)->whereNotNull('file_path')->pluck('file_path');
            foreach ($paths as $path) {
                if (is_string($path) && str_contains($path, '/storage/')) {
                    $files[] = substr($path, strpos($path, '/storage/') + strlen('/storage/'));
                }
            }
        }
        $files = array_values(array_unique($files));

        $deletedFiles = 0;
        $deletedCounts = [];
        $deletedUsers = [];

        DB::transaction(function () use ($existingReceiptTables, &$deletedCounts, &$deletedUsers) {
            // Tickets first: they reference users (created_by / reviewed_by).
            if (Schema::hasTable('tickets')) {
                $deletedCounts['tickets'] = DB::table('tickets')->delete();
            }

            foreach ($existingReceiptTables as $table) {
                $deletedCounts[$table] = DB::table($table)->delete();
            }

            $employeeIds = $this->testEmployeeQuery()->pluck('id')->all();

            if (!empty($employeeIds)) {
                if (Schema::hasTable('personal_access_tokens')) {
                    DB::table('personal_access_tokens')
                        ->where('tokenable_type', User::class)
                        ->whereIn('tokenable_id', $employeeIds)
                        ->delete();
                }
                $deletedUsers = $this->testEmployeeQuery()->pluck('email')->all();
                $deletedCounts['users'] = $this->testEmployeeQuery()->delete();
            }
        });

        // Delete the images only after the rows are committed.
        foreach ($files as $relativePath) {
            if (Storage::disk('public')->exists($relativePath)) {
                Storage::disk('public')->delete($relativePath);
                $deletedFiles++;
            }
        }

        $this->newLine();
        $this->info('Deleted:');
        foreach ($deletedCounts as $name => $count) {
            $this->line(sprintf('  %-36s %d', $name, $count));
        }
        if (!empty($deletedUsers)) {
            $this->line('  Test employee accounts removed: ' . implode(', ', $deletedUsers));
        }
        $this->line('  Receipt image files removed: ' . $deletedFiles);

        // Make clients see the empty data right away.
        app(ReceiptService::class)->invalidateReceiptCache();
        app(EmployeeService::class)->invalidateEmployeeCache();

        $adminCount = User::where('role', 'admin')->count();
        $this->newLine();
        $this->info('Done. Admin accounts remaining: ' . $adminCount);

        return 0;
    }

    /**
     * Query for the seeded test employee accounts only.
     */
    protected function testEmployeeQuery()
    {
        return User::query()
            ->where('role', 'employee')
            ->whereIn('email', self::TEST_EMPLOYEE_EMAILS);
    }
}
