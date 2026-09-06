import React from "react";
import { Button, Card } from "react-bootstrap";

interface TicketInfoProps {
  ticketId: bigint;
  price: bigint;
  sell: boolean;
  seat: bigint;
  onTicketSelect: (tokenId: bigint, price: bigint) => void;
  imageUrl?: string;
  //   select: boolean;
}

const BuyTicketCard: React.FC<TicketInfoProps> = ({
  ticketId,
  price,
  sell,
  seat,
  onTicketSelect,
  imageUrl,
}) => {
  const handleBuy = () => {
    onTicketSelect(ticketId, price);
  };

  const adjustedPrice = Number(price) / 10 ** 18;

  const adjustedPriceString =
    adjustedPrice < 0.000001 ? "< 0.000001" : adjustedPrice.toFixed(6);

  return (
    <Card className={`mb-3`} style={{ width: "18rem", cursor: "pointer" }}>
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
            <strong>Status:</strong> {sell ? "For Sale" : "Not for Sale"}
          </p>
        </Card.Text>
        {sell && (
          <Card.Footer className="text-muted">
            <Button variant="primary" onClick={handleBuy}>
              Approve {adjustedPriceString} TCOIN and Buy
            </Button>
          </Card.Footer>
        )}
        {!sell && (
          <Card.Footer className="text-muted">
            <Button variant="primary">
              Approve {adjustedPriceString} TCOIN and Buy
            </Button>
          </Card.Footer>
        )}
      </Card.Body>
    </Card>
  );
};

export default BuyTicketCard;
