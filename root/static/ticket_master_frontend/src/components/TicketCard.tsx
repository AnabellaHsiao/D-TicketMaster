import React from 'react';
import { Button, Card } from 'react-bootstrap';

interface TicketInfoProps {
  eventId: bigint;
  price: bigint;
  sell: boolean;
  seat: bigint;
  onTicketSelect: (selected: boolean) => void;
  select: boolean;
  onTicketSell: () => void;
  onTicketTransfer: () => void;
  imageUrl?: string;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const TicketCard: React.FC<TicketInfoProps> = ({ price, sell, seat, onTicketSelect, select, onTicketSell, onTicketTransfer, imageUrl}) => {
  const handleUnlist = () => {

    onTicketSelect(!select);
  };

  const handleSell = () => {
    onTicketSelect(false);
    onTicketSell();
  };

  const adjustedPrice = Number(price) / 10**18;

  const adjustedPriceString = adjustedPrice < 0.000001 ? "< 0.000001" : adjustedPrice.toFixed(6);

  return (
    <Card className={`mb-3 ${select ? 'border-success shadow' : ''}`}
      style={{ width: '18rem', cursor: 'pointer' }}>
         {imageUrl && imageUrl.trim() !== "" && (
                <Card.Img variant="top" src={imageUrl} className="event-card-img" />
              )}
      <Card.Body>
        <Card.Title>Seat #{seat}</Card.Title>
        <Card.Text>
          <p>
            <strong>Price:</strong> {adjustedPriceString} TCOIN
          </p>
          <p>
            <strong>Status:</strong> {sell ? 'For Sale' : 'Not for Sale'}
          </p>
        </Card.Text>
        {sell && (
          <Card.Footer className="text-muted">
            <Button variant="primary" onClick={handleUnlist}>
              Unlist
            </Button>
          </Card.Footer>
        )}
        {!sell && (
          <Card.Footer className="text-muted">
            <Button variant="primary" onClick={handleSell}>
              Sell
            </Button>
            <Button variant="primary" onClick={onTicketTransfer}>
              Transfer
            </Button>
          </Card.Footer>
        )}
      </Card.Body>
    </Card>
  );
};

export default TicketCard;