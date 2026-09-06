import React, { useState } from 'react';
import { Form, Button, Row, Col } from 'react-bootstrap';

interface EventCreateProps {
    onEventCreate: (
        uriArray: string[],
        priceArray: bigint[],
        eventLocation: string,
        eventDate: string,
        eventTime: string
    ) => void;
}

const EventForm: React.FC<EventCreateProps> = ({ onEventCreate }) => {
    const [to, setTo] = useState<string>('');
    const [uris, setUris] = useState<string[]>(['']);
    const [prices, setPrices] = useState<bigint[]>([0n]);
    const [location, setLocation] = useState<string>('');
    const [date, setDate] = useState<string>('');
    const [time, setTime] = useState<string>('');

    const handleUriChange = (index: number, value: string) => {
        const newUris = [...uris];
        newUris[index] = value;
        setUris(newUris);
    };

    const handlePriceChange = (index: number, value: bigint) => {
        const newPrices = [...prices];
        newPrices[index] = value;
        setPrices(newPrices);
    };

    const addUri = () => {
        setUris([...uris, '']);
        setPrices([...prices, 0n]);
    };

    const removeUri = (index: number) => {
        const newUris = [...uris];
        newUris.splice(index, 1);
        setUris(newUris);
        const newPrices = [...prices];
        newPrices.splice(index, 1);
        setPrices(newPrices);
    };

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();

        const adjustedPrices = prices.map((price) => price * 10n ** 18n);
        onEventCreate(uris, adjustedPrices, location, date, time);
    };

    return (
        <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
                <Form.Label>Reciever Address:</Form.Label>
                <Form.Control placeholder='0x' type="text" value={to} onChange={(e) => setTo(e.target.value as `0x${string}`)} required />
            </Form.Group>

            <Form.Group className="mb-3">
                <Form.Label>URIs and Prices:</Form.Label>
                {uris.map((uri, index) => (
                    <Row key={index} className="mb-2 align-items-center">
                        <Col xs="auto">
                            Seat {index + 1}:
                        </Col>
                        <Col>
                            <Form.Control type="text" placeholder="URI" value={uri} onChange={(e) => handleUriChange(index, e.target.value)} required />
                        </Col>
                        <Col>
                            <Form.Control type="text" placeholder="Price" value={prices[index].toString()} onChange={(e) => handlePriceChange(index, BigInt(e.target.value))} required />
                        </Col>
                        <Col xs="auto">
                            {uris.length > 1 && <Button variant="danger" onClick={() => removeUri(index)}>Remove</Button>}
                        </Col>
                    </Row>
                ))}
                <Button variant="secondary" onClick={addUri}>Add URI/Price</Button>
            </Form.Group>

            <Form.Group className="mb-3">
                <Form.Label>Location:</Form.Label>
                <Form.Control type="text" value={location} onChange={(e) => setLocation(e.target.value)} required />
            </Form.Group>

            <Form.Group className="mb-3">
                <Form.Label>Date:</Form.Label>
                <Form.Control type="text" value={date} onChange={(e) => setDate(e.target.value)} required />
            </Form.Group>

            <Form.Group className="mb-3">
                <Form.Label>Time:</Form.Label>
                <Form.Control type="text" value={time} onChange={(e) => setTime(e.target.value)} required />
            </Form.Group>

            <Button variant="primary" type="submit">Create Event</Button>
        </Form>
    );
};

export default EventForm;