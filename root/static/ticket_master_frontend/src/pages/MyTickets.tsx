import TicketCard from "../components/TicketCard";
import {
  useReadContract,
  BaseError,
  useAccount,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { wagmiContractConfig } from "../contracts/contracts";
import { useEffect, useState } from "react";
import { Button, Modal, Spinner } from "react-bootstrap";

interface TicketInfo {
  eventId: bigint;
  price: bigint;
  sell: boolean;
  seat: bigint;
}

interface TicketWithId {
  tokenId: bigint;
  ticketInfo: TicketInfo;
}

function MyTickets() {
  const [selected, setSelected] = useState<bigint[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [modalTicket, setModalTicket] = useState<TicketWithId | null>(null);
  const [salePrice, setSalePrice] = useState(0);

  const [transferModal, setTransferModal] = useState(false);
  const [transferTicket, setTransferTicket] = useState<TicketWithId | null>(
    null
  );
  const [transferAddress, setTransferAddress] = useState("");
  const handleCloseTransfer = () => setTransferModal(false);
  const handleShowTransfer = (ticketInfo: TicketWithId) => {
    setTransferModal(true);
    setTransferTicket(ticketInfo);
  };

  const handleClose = () => setShowModal(false);
  const handleShow = (ticketInfo: TicketWithId) => {
    setShowModal(true);
    setModalTicket(ticketInfo);
  };
  const { address } = useAccount();

  const {
    data: ticketIds,
    refetch: refetch1,
  } = useReadContract({
    ...wagmiContractConfig,
    functionName: "getUsersTokens",
    args: [address ?? "0x"],
    query: {
      enabled: !!address,
    },
  });
  const ids = ticketIds ? ticketIds : [];

  const {
    data: ticketInfo,
    error,
    isPending,
    refetch,
  } = useReadContract({
    ...wagmiContractConfig,
    functionName: "getTicketsInfo",
    args: [ids],
    query: {
      enabled: !!ids,
    },
  });
  const {
    data: ticketUrls,
  } = useReadContract({
    ...wagmiContractConfig,
    functionName: "getTicketUrl",
    args: ids && ids.length > 0 ? [ids] : [[BigInt(0)]], // Provide a default argument
    query: {
      enabled: ids.length > 0, // Only runs when there's data
    },
  });
  console.log(ticketUrls);
  function ipfsToHttp(ipfsUrl: string) {
    return ipfsUrl.replace("ipfs://", "https://ipfs.io/ipfs/");
  }

  const {
    data: hash,
    writeContract,
    isPending: writeLoading,
    isError: writeError,
  } = useWriteContract();

  const {
    isLoading: receiptLoading,
    isSuccess: receiptSuccess,
    isError: receiptError,
  } = useWaitForTransactionReceipt({
    hash,
  });

  useEffect(() => {
    if (receiptSuccess) {
      refetch1();
      refetch();
    }
  }, [receiptSuccess, refetch, refetch1]);
  const [ticketImages, setTicketImages] = useState<string[]>([]);
  useEffect(() => {
    const fetchAllImages = async () => {
      if (!ticketUrls || ticketUrls.length === 0) {
        console.log("No ticket URLs to fetch lol.");
        return;
      }

      try {
        const imageUrls = await Promise.all(
          ticketUrls.map(async (uri: string) => {
            // Handle cases where the URI might be empty/undefined
            if (!uri) return null;

            let url = uri;
            if (uri.startsWith("ipfs://")) {
              url = ipfsToHttp(uri);
            }

            const res = await fetch(url);
            const metadata = await res.json();
            let image = metadata.image;

            // If image is also ipfs://, convert it
            if (image && image.startsWith("ipfs://")) {
              image = ipfsToHttp(image);
            }

            return image;
          })
        );

        console.log("Fetched image URLs:", imageUrls);
        setTicketImages(imageUrls); // filter out null/undefined
      } catch (error) {
        console.error("Error fetching ticket metadata:", error);
      }
    };

    fetchAllImages();
  }, [ticketUrls]); // Triggers when ticketUrls updates

  const handleSelect = async (tokenId: bigint, select: boolean) => {
    if (select) {
      setSelected([...selected, tokenId]);
    } else {
      setSelected(selected.filter((id) => id !== tokenId));
    }
    console.log("selected", selected);
  };

  if (isPending)
    return (
      <div className="p-4">
        <h2 className="text-2xl font-bold mb-4">My Tickets</h2>
        <div>Loading...</div>
      </div>
    );

  if (error)
    return (
      <div className="p-4">
        <h2 className="text-2xl font-bold mb-4">My Tickets</h2>
        <div>
          Error fetching events: {(error as unknown as BaseError).message}
        </div>
      </div>
    );

  // const ticketInfo = tickets?.[0] as TicketInfo[] | undefined;

  if (
    !ticketInfo ||
    !ticketIds ||
    ticketInfo.length === 0 ||
    ticketIds.length === 0 ||
    ticketInfo.length !== ticketIds.length
  ) {
    return (
      <div className="p-4">
        <h2 className="text-2xl font-bold mb-4">My Tickets</h2>
        <p>You have no tickets or an error occurred.</p>
      </div>
    );
  }

  const ticketsWithIds: TicketWithId[] = ticketInfo.map((info, index) => ({
    tokenId: ticketIds[index],
    ticketInfo: info,
  }));

  const ticketsByEvent: { [eventId: string]: TicketWithId[] } =
    ticketsWithIds.reduce(
      (
        acc: { [eventId: string]: TicketWithId[] },
        ticketWithId: TicketWithId
      ) => {
        const eventId = ticketWithId.ticketInfo.eventId.toString();
        if (!acc[eventId]) {
          acc[eventId] = [];
        }
        acc[eventId].push(ticketWithId);
        return acc;
      },
      {}
    );

  const handleUnlistTickets = () => {
    if (writeContract) {
      writeContract({
        ...wagmiContractConfig,
        functionName: "unlistTokens",
        args: [selected],
      });
      setSelected([]);
    }
  };

  const handleTicketSell = (tokenId: bigint, price: number) => {
    const adjustedPrice = BigInt(price * 10 ** 18);
    if (writeContract) {
      writeContract({
        ...wagmiContractConfig,
        functionName: "sellToken",
        args: [tokenId, adjustedPrice],
      });
    }

    handleClose();
  };

  const handleTicketTransfer = (tokenId: bigint, sendAddress: string) => {
    console.log("Transfering ticket", tokenId, "to", sendAddress);
    if (writeContract) {
      writeContract({
        ...wagmiContractConfig,
        functionName: "safeTransferFrom",
        args: [address as `0x{string}`, sendAddress as `0x{string}`, tokenId],
      });
    }
    handleCloseTransfer();
  };

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">My Tickets</h2>
      {writeLoading && (
        <div className="mb-3">
          <Spinner animation="border" size="sm" /> Unlisting tickets...
        </div>
      )}

      {writeError && (
        <div className="mb-3 text-danger">Error unlisting tickets</div>
      )}

      {receiptLoading && (
        <div className="mb-3">
          <Spinner animation="border" size="sm" /> Waiting for transaction
          receipt...
        </div>
      )}

      {receiptSuccess && (
        <div className="mb-3 text-success">
          Tickets unlisted successfully! Transaction hash: {hash}
        </div>
      )}

      {receiptError && (
        <div className="mb-3 text-danger">Error confirming transaction.</div>
      )}
      {selected.length > 0 && (
        <Button
          variant="primary"
          onClick={handleUnlistTickets}
          className="mb-3"
        >
          Unlist Selected ({selected.length})
        </Button>
      )}
      {Object.entries(ticketsByEvent).map(([eventId, eventTickets],index) => (
        <div key={eventId} className="mb-6">
          <h3 className="text-xl font-semibold mb-2">Event {eventId}</h3>
          <div style={{ display: "flex", flexWrap: "wrap" }}>
            {eventTickets.map(({ ticketInfo, tokenId }) => (
              <TicketCard
                key={`${eventId}-${index}`}
                imageUrl={ticketImages[index]}
                eventId={ticketInfo.eventId}
                price={ticketInfo.price}
                sell={ticketInfo.sell}
                seat={ticketInfo.seat}
                onTicketSelect={(selected) => handleSelect(tokenId, selected)}
                select={selected.includes(tokenId)}
                onTicketSell={() => handleShow({ tokenId, ticketInfo })}
                onTicketTransfer={() =>
                  handleShowTransfer({ tokenId, ticketInfo })
                }
              />
            ))}
          </div>
        </div>
      ))}
      <div
        className="modal show"
        style={{ display: "block", position: "initial" }}
      >
        <Modal show={showModal} onHide={handleClose}>
          <Modal.Header closeButton>
            <Modal.Title>Sell Ticket</Modal.Title>
          </Modal.Header>
          {/* Set Price to sell for and then call handleSell */}
          <Modal.Body>
            <p>Selling Ticket #{modalTicket?.ticketInfo.seat}</p>
            <p>Event ID: {modalTicket?.ticketInfo.eventId}</p>
            <p>
              Price:{" "}
              {Number(modalTicket?.ticketInfo.price) / 10 ** 18 < 0.000001
                ? "< 0.000001"
                : (Number(modalTicket?.ticketInfo.price) / 10 ** 18).toFixed(
                    6
                  )}{" "}
              TCOIN
            </p>
            <p>Price to sell for:</p>
            <input
              type="number"
              onChange={(e) => setSalePrice(Number(e.target.value))}
            />
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleClose}>
              Close
            </Button>
            <Button
              variant="primary"
              onClick={() => handleTicketSell(modalTicket?.tokenId ?? 0n, salePrice)}
            >
              Sell
            </Button>
          </Modal.Footer>
        </Modal>

        <Modal show={transferModal} onHide={handleCloseTransfer}>
          <Modal.Header closeButton>
            <Modal.Title>Sell Ticket</Modal.Title>
          </Modal.Header>
          {/* Set Price to sell for and then call handleSell */}
          <Modal.Body>
            <p>Transfer Ticket #{transferTicket?.ticketInfo.seat}</p>
            <p>Event ID: {transferTicket?.ticketInfo.eventId}</p>
            <p>
              Price:{" "}
              {Number(transferTicket?.ticketInfo.price) / 10 ** 18 < 0.000001
                ? "< 0.000001"
                : (Number(transferTicket?.ticketInfo.price) / 10 ** 18).toFixed(
                    6
                  )}{" "}
              TCOIN
            </p>
            <p>Address to send to:</p>
            <input
              type="text"
              placeholder="0x"
              onChange={(e) => setTransferAddress(e.target.value)}
            />
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseTransfer}>
              Close
            </Button>
            <Button
              variant="primary"
              onClick={() =>
                handleTicketTransfer(transferTicket?.tokenId ?? 0n, transferAddress)
              }
            >
              Transfer
            </Button>
          </Modal.Footer>
        </Modal>
      </div>
    </div>
  );
}

export default MyTickets;
