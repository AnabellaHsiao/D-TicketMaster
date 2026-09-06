import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import EventForm from "../components/EventForm";
import { useWaitForTransactionReceipt, useWriteContract } from "wagmi";
import { wagmiContractConfig } from "../contracts/contracts";

const EventCreate: React.FC = () => {
  const navigate = useNavigate();
  // const [inputError, setInputError] = useState(false);

  const { data: hash, error, isPending, writeContract } = useWriteContract();

  const { isLoading, isSuccess, isError, data } = useWaitForTransactionReceipt({
    hash,
  });
  // const validateIpfsUrls = async (uriArray: string[]) => {
  //   const ipfsGateway = "https://ipfs.io/ipfs/";

  //   const results = await Promise.all(
  //     uriArray.map(async (each) => {
  //       if (!each.startsWith("ipfs://")) return false;

  //       const cid = each.replace("ipfs://", "");
  //       const url = `${ipfsGateway}${cid}`;

  //       try {
  //         const res = await fetch(url, { method: "HEAD" });
  //         return res.ok;
  //       } catch (error) {
  //         return false;
  //       }
  //     })
  //   );

  //   return results.every(Boolean);
  // };
  // const checkIpfsIsValidJson = async (ipfsUri: string): Promise<boolean> => {
  //   // Check it starts with ipfs://
  //   if (!ipfsUri.startsWith("ipfs://")) return false;

  //   // Remove "ipfs://" and form a gateway URL
  //   const cid = ipfsUri.replace("ipfs://", "");
  //   const url = `https://ipfs.io/ipfs/${cid}`;

  //   try {
  //     const response = await fetch(url);

  //     if (!response.ok) {
  //       console.error(`Failed to fetch IPFS content: ${response.statusText}`);
  //       return false;
  //     }

  //     const text = await response.text();

  //     try {
  //       JSON.parse(text);
  //       // It's valid JSON
  //       return true;
  //     } catch (jsonError) {
  //       console.error("Not valid JSON:", jsonError);
  //       return false;
  //     }

  //   } catch (error) {
  //     console.error("Fetch error:", error);
  //     return false;
  //   }
  // };



  const handleEventCreate = async (
    uriArray: string[],
    priceArray: bigint[],
    eventLocation: string,
    eventDate: string,
    eventTime: string
  ) => {

    if (writeContract) {
      console.log("Params", uriArray, priceArray, eventLocation, eventDate, eventTime);
      writeContract({
        ...wagmiContractConfig,
        functionName: "safeMintEvent",
        args: [
          uriArray,
          priceArray,
          eventLocation,
          eventDate,
          eventTime,
        ],
      });
    }
  };

  // Navigate on success
  useEffect(() => {
    if (isSuccess) {
      const timer = setTimeout(() => {
        navigate("/events"); // replace with your route path
      }, 1000); // 1 second delay to show success message (optional)

      return () => clearTimeout(timer);
    }
  }, [isSuccess, navigate]);

  return (
    <div>
      <EventForm onEventCreate={handleEventCreate} />
      {/* {inputError && (
        <div style={{ color: "red", marginTop: "10px" }}>
          Incorrect input/JSON
        </div>
      )} */}
      {isPending && <div>Creating Event...</div>}
      {isLoading && <div>Waiting for transaction confirmation...</div>}
      {isSuccess && (
        <div>
          Event created successfully! Transaction: {data?.transactionHash}
        </div>
      )}
      {isError && <div>Error creating event: {error?.message}</div>}
    </div>
  );
};

export default EventCreate;
