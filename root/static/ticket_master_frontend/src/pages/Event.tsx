import EventCard from '../components/EventCard';
import { useAccount, useReadContract, type BaseError } from 'wagmi';
import { wagmiContractConfig } from '../contracts/contracts';
import { useEffect, useState } from 'react';
// TODO: Make this look a lot better and add/remove time
function Event() {
  const { address } = useAccount();
  const { data: events, error, isPending } = useReadContract({
    ...wagmiContractConfig,
    functionName: 'getEventList',
    args: [],
  }
);
const ids = events ? events.map((event) => BigInt(event.firstTicketId)) : [];

// Always call useReadContract even if ids is empty
const { data: ticketUrls} = useReadContract({
  ...wagmiContractConfig,
  functionName: 'getTicketUrl',
  args: ids.length > 0 ? [ids] : [[BigInt(0)]],  // Provide a default argument
  query: {
    enabled: ids.length > 0,                // Only runs when there's data
  },
  

});

//  console.log("ticketUrls",ticketUrls);
// Helper to convert IPFS to HTTP gateway URLs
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
}, [ticketUrls]); // Triggers when ticketUrls updates

  if (isPending) return <div>Loading...</div>

  if (error)
    return (
      <div>
        Error fetching events: {(error as unknown as BaseError).message}
      </div>
    )

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Events</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap' }}>
        {events && events.map((event, i) => (
          
          <div key={i} className="p-2 w-full sm:w-1/2 md:w-1/3 lg:w-1/4">
            <EventCard
              imageUrl={ticketImages[i] }
              eventId={i}
              eventName={`Event ${i + 1}`}
              eventDate={event.date}
              eventTime={event.time}
              eventLocation={event.location}
              supply={event.supply}
              own={address === event.owner}
            />
          </div>

        ))}
      </div>
    </div>
  );
}

export default Event;