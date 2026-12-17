<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\GeminiService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class GeminiTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::create([
            'name' => 'System Administrator',
            'email' => 'admin@km100.ph',
            'password' => Hash::make('Admin123!'),
            'role' => 'admin',
            'branch' => 'All',
            'department' => 'Administration',
            'is_active' => true,
        ]);
    }

    public function test_unauthenticated_user_cannot_access_gemini(): void
    {
        $response = $this->getJson('/api/v1/gemini/health');
        $response->assertStatus(401);

        $postRes = $this->postJson('/api/v1/gemini/generate', [
            'prompt' => 'Hello',
        ]);
        $postRes->assertStatus(401);
    }

    public function test_gemini_health_endpoint_reports_connected(): void
    {
        Http::fake([
            'generativelanguage.googleapis.com/*' => Http::response([
                'candidates' => [
                    [
                        'content' => [
                            'parts' => [['text' => 'OK']],
                        ],
                    ],
                ],
            ], 200),
        ]);

        $response = $this->actingAs($this->admin, 'sanctum')->getJson('/api/v1/gemini/health');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'ok' => true,
                    'status' => 'connected',
                ],
            ]);
    }

    public function test_gemini_generates_text_content(): void
    {
        Http::fake([
            'generativelanguage.googleapis.com/*' => Http::response([
                'candidates' => [
                    [
                        'content' => [
                            'parts' => [
                                ['text' => 'The total expenses for PETC branch in March 2026 are 4,554.00 PHP.'],
                            ],
                        ],
                    ],
                ],
            ], 200),
        ]);

        $response = $this->actingAs($this->admin, 'sanctum')->postJson('/api/v1/gemini/generate', [
            'prompt' => 'Summarize PETC March 2026 expenses',
            'system_instruction' => 'You are an accounting assistant for KM100.',
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'text' => 'The total expenses for PETC branch in March 2026 are 4,554.00 PHP.',
            ]);
    }

    public function test_gemini_multimodal_receipt_processing(): void
    {
        Http::fake([
            'generativelanguage.googleapis.com/*' => Http::response([
                'candidates' => [
                    [
                        'content' => [
                            'parts' => [
                                [
                                    'text' => json_encode([
                                        'isReceipt' => true,
                                        'rejectionReason' => '',
                                        'establishment' => 'SHELL GASOLINE STATION',
                                        'receipt_date' => '2026-11-20',
                                        'description' => 'Unleaded Fuel Refill',
                                        'or_number' => 'OR-99124',
                                        'amount' => 1800.50,
                                        'currency' => 'PHP',
                                        'line_items' => [
                                            [
                                                'qty' => '30',
                                                'unit' => 'L',
                                                'name' => 'V-Power Gasoline',
                                                'unit_price' => 60.01,
                                                'amount' => 1800.50,
                                            ],
                                        ],
                                    ]),
                                ],
                            ],
                        ],
                    ],
                ],
            ], 200),
        ]);

        $response = $this->actingAs($this->admin, 'sanctum')->postJson('/api/v1/gemini/process-receipt', [
            'image' => 'data:image/jpeg;base64,' . base64_encode('sample-shell-receipt'),
            'receipt_type' => 'PETC Expense',
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'is_receipt' => true,
                'data' => [
                    'establishment' => 'SHELL GASOLINE STATION',
                    'amount' => 1800.50,
                    'currency' => 'PHP',
                    'or_number' => 'OR-99124',
                ],
            ]);
    }

    public function test_gemini_health_falls_back_when_primary_models_report_high_demand(): void
    {
        Http::fake(function ($request) {
            if (str_contains($request->url(), 'gemini-3.5-flash:')) {
                return Http::response([
                    'candidates' => [
                        [
                            'content' => [
                                'parts' => [['text' => 'OK']],
                            ],
                        ],
                    ],
                ], 200);
            }

            return Http::response([
                'error' => [
                    'code' => 503,
                    'message' => 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.',
                ],
            ], 503);
        });

        $response = $this->actingAs($this->admin, 'sanctum')->getJson('/api/v1/gemini/health');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'ok' => true,
                    'status' => 'connected',
                    'model' => 'gemini-3.5-flash',
                ],
            ]);
    }

    public function test_gemini_available_models_keep_primary_first_then_legacy_flash_fallbacks(): void
    {
        $models = app(GeminiService::class)->getAvailableModels();

        $this->assertSame([
            'gemini-3.5-flash-lite',
            'gemini-3.1-flash-lite',
            'gemini-3.5-flash',
            'gemini-3.8-flash',
        ], $models);
    }

    public function test_gemini_health_omits_thinking_config_and_falls_back_to_working_model(): void
    {
        Http::fake([
            'generativelanguage.googleapis.com/*' => Http::sequence()
                ->push([
                    'error' => [
                        'code' => 503,
                        'message' => 'This model is currently experiencing high demand.',
                    ],
                ], 503)
                ->push([
                    'candidates' => [
                        [
                            'content' => [
                                'parts' => [['text' => 'OK']],
                            ],
                        ],
                    ],
                ], 200),
        ]);

        $response = $this->actingAs($this->admin, 'sanctum')->getJson('/api/v1/gemini/health');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'ok' => true,
                    'status' => 'connected',
                    'model' => 'gemini-3.1-flash-lite',
                ],
            ]);

        Http::assertSent(function ($request) {
            $body = $request->data();
            $generationConfig = $body['generationConfig'] ?? [];

            return !array_key_exists('thinkingConfig', $generationConfig);
        });
    }

    public function test_gemini_health_redacts_api_key_in_error_messages(): void
    {
        Http::fake(function () {
            throw new \Illuminate\Http\Client\ConnectionException(
                'cURL error 28 for https://generativelanguage.googleapis.com/v1beta/models/test:generateContent?key=secret-test-key-123'
            );
        });

        $response = $this->actingAs($this->admin, 'sanctum')->getJson('/api/v1/gemini/health');

        $response->assertStatus(503);
        $this->assertStringNotContainsString('secret-test-key-123', $response->content());
        $this->assertStringContainsString('key=REDACTED', $response->content());
    }

    public function test_gemini_handles_api_errors_gracefully(): void
    {
        Http::fake([
            'generativelanguage.googleapis.com/*' => Http::response([
                'error' => [
                    'code' => 503,
                    'message' => 'The model is overloaded. Please try again later.',
                ],
            ], 503),
        ]);

        $response = $this->actingAs($this->admin, 'sanctum')->postJson('/api/v1/gemini/generate', [
            'prompt' => 'Test overloaded',
        ]);

        // Should return a clean JSON error response, NOT an unhandled 500 crash
        $response->assertStatus(502)
            ->assertJson([
                'success' => false,
            ]);
    }
}
