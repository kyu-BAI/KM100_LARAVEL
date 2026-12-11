<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\V1\ReviewTicketRequest;
use App\Http\Requests\V1\StoreTicketRequest;
use App\Http\Resources\V1\TicketResource;
use App\Services\TicketService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TicketController extends Controller
{
    protected TicketService $ticketService;

    public function __construct(TicketService $ticketService)
    {
        $this->ticketService = $ticketService;
    }

    public function index(Request $request): JsonResponse
    {
        $tickets = $this->ticketService->listTickets(
            $request->user(),
            $request->only(['branch', 'status', 'ticket_type'])
        );

        return response()->json([
            'success' => true,
            'data' => TicketResource::collection($tickets),
        ], 200);
    }

    public function store(StoreTicketRequest $request): JsonResponse
    {
        $ticket = $this->ticketService->createTicket($request->user(), $request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Ticket submitted and pending administrator approval.',
            'data' => new TicketResource($ticket),
        ], 201);
    }

    public function approve(ReviewTicketRequest $request, string $id): JsonResponse
    {
        $validated = $request->validated();
        $ticket = $this->ticketService->approveTicket(
            $request->user(),
            $id,
            $validated['admin_notes'] ?? null,
            (bool) ($validated['close_ticket'] ?? false)
        );

        return response()->json([
            'success' => true,
            'message' => 'Ticket verified, approved, and data stored in database.',
            'data' => new TicketResource($ticket),
        ], 200);
    }

    public function reject(ReviewTicketRequest $request, string $id): JsonResponse
    {
        $validated = $request->validated();
        $ticket = $this->ticketService->rejectTicket(
            $request->user(),
            $id,
            $validated['admin_notes'] ?? null,
            (bool) ($validated['close_ticket'] ?? false)
        );

        return response()->json([
            'success' => true,
            'message' => 'Ticket declined. No data was stored.',
            'data' => new TicketResource($ticket),
        ], 200);
    }

    public function close(ReviewTicketRequest $request, string $id): JsonResponse
    {
        $validated = $request->validated();
        $ticket = $this->ticketService->closeTicket(
            $request->user(),
            $id,
            $validated['confirmation_message'] ?? null
        );

        return response()->json([
            'success' => true,
            'message' => 'Ticket closed and confirmation sent to the manager.',
            'data' => new TicketResource($ticket),
        ], 200);
    }

    public function acknowledge(Request $request, string $id): JsonResponse
    {
        $ticket = $this->ticketService->acknowledgeConfirmation($request->user(), $id);

        return response()->json([
            'success' => true,
            'data' => new TicketResource($ticket),
        ], 200);
    }
}
