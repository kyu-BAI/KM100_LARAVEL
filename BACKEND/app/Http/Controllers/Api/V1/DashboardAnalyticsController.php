<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\V1\DashboardAnalyticsRequest;
use App\Services\AnalyticsService;
use Illuminate\Http\JsonResponse;

class DashboardAnalyticsController extends Controller
{
    protected AnalyticsService $analyticsService;

    public function __construct(AnalyticsService $analyticsService)
    {
        $this->analyticsService = $analyticsService;
    }

    /**
     * GET /api/v1/dashboard/analytics
     *
     * Returns mathematically synchronized dashboard analytics for a single (year, month, entity, category) slice.
     */
    public function index(DashboardAnalyticsRequest $request): JsonResponse
    {
        $analytics = $this->analyticsService->getDashboardAnalytics(
            $request->user(),
            $request->validated()
        );

        return response()->json([
            'success' => true,
            'data' => $analytics,
        ], 200);
    }
}
