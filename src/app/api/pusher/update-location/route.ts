import pusher from "@/lib/pusher";

const updateLocation = async (req: Request) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }
    try {
        const { latitude, longitude } = await req.json();
        if (typeof latitude !== "number" || typeof longitude !== "number") {
            return new Response("Invalid data", { status: 400 });
        }
        const channelName = 'private-ambulance-channel';
        const eventName = 'location-update';
        
        console.log(`SERVER: Triggering event '${eventName}' on channel '${channelName}'`); 

        await pusher.trigger("private-ambulance-channel", "location-update", {
            latitude,
            longitude,
        });
        return new Response("Location updated successfully", { status: 200 });
    } catch (error) {
        console.error("Error updating location:", error);
        return new Response("Internal Server Error", { status: 500 });
    }
};

export { updateLocation as POST };