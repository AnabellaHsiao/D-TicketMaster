import React from "react";
import { Card, Button, Modal, Form } from "react-bootstrap";
import "../EventCard.css";
import { useNavigate } from 'react-router-dom';
import { useWaitForTransactionReceipt, useWriteContract } from "wagmi";
import { wagmiContractConfig } from "../contracts/contracts";

interface EventCardProps {
  eventId: number;
  eventName: string;
  eventDate: string;
  eventTime: string;
  eventLocation: string;
  supply: bigint;
  imageUrl?: string;
  own: boolean;
}

const EventCard: React.FC<EventCardProps> = ({
  eventId,
  eventName,
  eventDate,
  eventTime,
  eventLocation,
  supply,
  imageUrl,
  own,
}) => {
  const [editModalShow, setEditModalShow] = React.useState(false);
  const handleClose = () => setEditModalShow(false);

  const navigate = useNavigate();

  const handleListClick = () => {
    navigate(`/event/${eventId}`);
  };

  const {
    data: hash,
    writeContract,
  } = useWriteContract();

  useWaitForTransactionReceipt({
    hash,
  });

  const handleSave = () => {
    const formDate = (document.getElementById("eventDateForm") as HTMLInputElement).value;
    const formTime = (document.getElementById("eventTimeForm") as HTMLInputElement).value;
    const formLocation = (document.getElementById("eventLocationForm") as HTMLInputElement).value;
  
    if (writeContract) {
      writeContract({
        ...wagmiContractConfig,
        functionName: 'editEventInfo',
        args: [BigInt(eventId), formLocation, formDate, formTime],
      });
    }
    setEditModalShow(false);
  };

  return (
    <>
      <Card className="event-card">
        {imageUrl && imageUrl.trim() !== "" && (
          <Card.Img variant="top" src={imageUrl} className="event-card-img" />
        )}

        <Card.Body className="event-card-body">
          <Card.Title>{eventName}</Card.Title>

          <Card.Text className="event-card-text">
            <strong>Date:</strong> {eventDate}
            <br />
            <strong>Time:</strong> {eventTime}
            <br />
            <strong>Location:</strong> {eventLocation}
            <br />
            <strong>Total Tickets:</strong> {supply.toString()}
          </Card.Text>

          <Button variant="primary" onClick={handleListClick}>
            See Tickets
          </Button>
          {own && (
            <>
              <hr className="my-4" />
              <Button variant="secondary" onClick={() => setEditModalShow(true)}>
                Edit Event
              </Button>
            </>
          )}
        </Card.Body>
      </Card>

      <Modal show={editModalShow} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Event</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group controlId="formEventDate">
              <Form.Label>Event Date</Form.Label>
              <Form.Control type="date" placeholder={eventDate} id="eventDateForm"/>
            </Form.Group>
            <Form.Group controlId="formEventTime">
              <Form.Label>Event Time</Form.Label>
              <Form.Control type="time" placeholder={eventTime} id="eventTimeForm"/>
            </Form.Group>
            <Form.Group controlId="formEventLocation">
              <Form.Label>Event Location</Form.Label>
              <Form.Control type="text" placeholder={eventLocation} id="eventLocationForm"/>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Close
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default EventCard;
