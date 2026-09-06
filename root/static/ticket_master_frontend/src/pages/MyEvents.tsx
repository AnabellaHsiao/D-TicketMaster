/* eslint-disable @typescript-eslint/no-explicit-any */
import EventCard from "../components/EventCard";
import { useAccount, useReadContract, type BaseError } from "wagmi";
import { wagmiContractConfig } from "../contracts/contracts";
import { useEffect, useState } from 'react';
function MyEvents() {
  const { address } = useAccount();

  const {
    data: events,
    error,
    isPending,
  } = useReadContract({
    ...wagmiContractConfig,
    functionName: "getEventList",
    args: [],
  });

  let myEvents: { event: any; index: number }[] = [];

  if (events) {
    myEvents = events
      .map((event, index) => ({ event, index }))
      .filter(({ event }) => event.owner === address);
  }
  const ids = events ? events.map((event) => BigInt(event.firstTicketId)) : [];

  // Always call useReadContract even if ids is empty
  const {
    data: ticketUrls
  } = useReadContract({
    ...wagmiContractConfig,
    functionName: "getTicketUrl",
    args: ids.length > 0 ? [ids] : [[BigInt(0)]], // Provide a default argument
    query: {
      enabled: ids.length > 0, // Only runs when there's data
    },
  });
  function ipfsToHttp(ipfsUrl: string) {
  return ipfsUrl.replace("ipfs://", "https://ipfs.io/ipfs/");
}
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
}, [ticketUrls]);

  if (isPending) return <div>Loading...</div>;

  if (error)
    return (
      <div>
        Error fetching events: {(error as unknown as BaseError).message}
      </div>
    );

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Events</h2>
      <p>My Events</p>
      <div style={{ display: "flex", flexWrap: "wrap" }}>
        {myEvents.map(({ event, index },i) => (
          <div key={index} className="p-2 w-full sm:w-1/2 md:w-1/3 lg:w-1/4">
            <EventCard
              eventId={index + 1}
            imageUrl={ticketImages[i] }
              eventName={event.name}
              eventDate={event.date}
              eventTime={event.time}
              eventLocation={event.location}
              supply={event.supply}
                            own={true}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default MyEvents;
