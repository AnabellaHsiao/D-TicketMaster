import React, { useState } from 'react';
import { Container, Form, Button, Alert } from 'react-bootstrap';
import { wagmiContractConfig } from '../contracts/contracts';
import { useReadContract } from 'wagmi';


const TicketSearch: React.FC = () => {
    const [ticketId, setTicketId] = useState<bigint|null>(null);
    
    const { data: ticketInfo} = useReadContract({
        ...wagmiContractConfig,
        functionName: 'getTicketsInfo',
        args: [[ticketId ?? 0n]],
        query: {
            enabled: !!ticketId,
        },
    });

    const { data: owner } = useReadContract({
        ...wagmiContractConfig,
        functionName: 'ownerOf',
        args: [ticketId ?? 0n],
    });

    return (
        <Container className="py-4">
            <h1 className="mb-4">Ticket Search</h1>

            <Form>
                <Form.Group className="mb-3">
                    <Form.Label>Ticket ID</Form.Label>
                    <Form.Control
                        type="text"
                        placeholder="Enter ticket ID"
                        onChange={(e) => setTicketId(BigInt(e.target.value))}
                        required
                    />
                </Form.Group>
                <Button variant="primary" type="submit">
                    Search Ticket
                </Button>
            </Form>

            {ticketId && !owner && (
                <Alert variant="info" className="mt-4">
                    Searching for ticket with ID {ticketId}...
                </Alert>
            )}
            {ticketInfo && owner && (
                <Alert variant="success" className="mt-4">
                    <Alert.Heading>Found Ticket</Alert.Heading>
                    <p>
                        <strong>Owner:</strong> {owner}
                    </p>
                    <p>
                        <strong>Event ID:</strong> {ticketInfo[0].eventId}
                    </p>
                    <p>
                        <strong>Price:</strong> {Number(ticketInfo[0].price) / 10 ** 18 < 0.000001 ? "< 0.000001" : (Number(ticketInfo[0].price) / 10 ** 18).toFixed(6)}
                        <p> TCOIN</p>
                    </p>
                    <p>
                        <strong>Seat:</strong> {ticketInfo[0].seat}
                    </p>
                    <p>
                        <strong>Status:</strong> {ticketInfo[0].sell ? 'For Sale' : 'Not for Sale'}
                    </p>
                </Alert>
            )}
        </Container>
    );
};

export default TicketSearch;