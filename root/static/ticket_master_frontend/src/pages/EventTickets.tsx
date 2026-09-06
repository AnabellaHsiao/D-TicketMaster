import {
  useReadContract,
  BaseError,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import { wagmiContractConfig } from "../contracts/contracts";
import { tCoinContract } from "../contracts/tokenContract";
import { useEffect, useState } from "react";
import { Spinner } from "react-bootstrap";
import { useParams } from "react-router-dom";
import BuyTicketCard from "../components/BuyTicketCard";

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

function EventTickets() {
  const { eventId } = useParams();
  console.log("eventId", eventId);
  // const [selected, setSelected] = useState<bigint[]>([]);

  const { data: tcoinAddr } = useReadContract({
    ...wagmiContractConfig,
    functionName: "tcoin",
    args: [],
  });

  const {
    data: ticketIds,
    error: error1,
    isPending: isPending1,
    refetch: refetch1,
  } = useReadContract({
    ...wagmiContractConfig,
    functionName: "getEventTickets",
    args: [eventId ? BigInt(eventId) : BigInt(0)],
    query: {
      enabled: !!eventId,
    },
  });
  console.log("tickets", ticketIds);
  const ids = ticketIds ? ticketIds : [];

  const {
    data: ticketInfo,
    error: error2,
    isPending: isPending2,
    refetch: refetch2,
  } = useReadContract({
    ...wagmiContractConfig,
    functionName: "getTicketsInfo",
    args: [ids],
    query: {
      enabled: !!ticketIds,
    },
  });
  console.log("ticketInfo", ticketInfo);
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
      refetch2();
    }


  }, [receiptSuccess, refetch1, refetch2]);
  const [ticketImages, setTicketImages] = useState<string[]>([]);
  useEffect(() => {
    const fetchAllImages = async () => {
      if (!ticketUrls || ticketUrls.length === 0) {
        console.log('No ticket URLs to fetch lol.');
        return;
      }

      try {
        const imageUrls = await Promise.all(
          ticketUrls.map(async (uri: string) => {
            // Handle cases where the URI might be empty/undefined
            if (!uri) return null;

            let url = uri;
            if (uri.startsWith('ipfs://')) {
              url = ipfsToHttp(uri);
            }

            const res = await fetch(url);
            const metadata = await res.json();
            let image = metadata.image;

            // If image is also ipfs://, convert it
            if (image && image.startsWith('ipfs://')) {
              image = ipfsToHttp(image);
            }

            return image;
          })
        );

        console.log('Fetched image URLs:', imageUrls);
        setTicketImages(imageUrls); // filter out null/undefined
      } catch (error) {
        console.error('Error fetching ticket metadata:', error);
      }
    };

    fetchAllImages();
  }, [ticketUrls]); // Triggers when ticketUrls updates

  const handleBuy = async (tokenId: bigint, price: bigint) => {
    console.log("Approve", tokenId, price);
    if (tcoinAddr) {
      await writeContract({
        address: tcoinAddr,
        abi: tCoinContract.abi,
        functionName: "approve",
        args: [wagmiContractConfig.address, price],

      });
    }

    console.log("Buying ticket", tokenId);
    await writeContract({
      ...wagmiContractConfig,
      functionName: "buyTicket",
      args: [tokenId],
    });
  };

  if (isPending1 || isPending2)
    return (
      <div className="p-4">
        <h2 className="text-2xl font-bold mb-4">My Tickets</h2>
        <div>Loading...</div>
      </div>
    );

  if (error1 || error2)
    return (
      <div className="p-4">
        <h2 className="text-2xl font-bold mb-4">My Tickets</h2>
        <div>Error fetching events:</div>
        <div>{(error1 as unknown as BaseError).message}</div>
        <div>{(error2 as unknown as BaseError).message}</div>
      </div>
    );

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

  const filteredTickets = ticketsWithIds.filter(
    (ticket) => ticket.ticketInfo.sell
  );

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Tickets</h2>
      {writeLoading && (
        <div className="mb-3">
          <Spinner animation="border" size="sm" /> Buy Tickets
        </div>
      )}

      {writeError && (
        <div className="mb-3 text-danger">Error buying tickets</div>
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
        <div>
          <div className="mb-3 text-danger">Error confirming transaction.</div>
          {/* <div>Error: {(writeError2 as BaseError).shortMessage}</div> */}
        </div>
      )}
      <div style={{ display: "flex", flexWrap: "wrap" }}>
        {filteredTickets.length === 0 && <p>No tickets available for sale.</p>}
        {filteredTickets.map(({ ticketInfo, tokenId }, index) => (
          <BuyTicketCard
            key={index}
            imageUrl={ticketImages[index]}
            ticketId={tokenId}
            price={ticketInfo.price}
            sell={ticketInfo.sell}
            seat={ticketInfo.seat}
            onTicketSelect={handleBuy}
          />
        ))}
      </div>
    </div>
  );
}

export default EventTickets;
