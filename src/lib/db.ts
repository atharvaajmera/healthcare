export type Driver= {
  id: string;
  name: string;
  vehicleNumber: string;
    vehicleType: string;
    phoneNumber: string;
    username: string;
    password: string;
}

export const DRIVERS: Driver[] = [
  {
    id: "1",
    name: "John Doe",
    vehicleNumber: "MH12AB1234",
    vehicleType: "Ambulance",
    phoneNumber: "1234567890",
    username: "johndoe",
    password: "password123",
    },
{
    id: "2",
    name: "Jane Smith",
    vehicleNumber: "MH12CD5678",
    vehicleType: "Ambulance",
    phoneNumber: "0987654321",
    username: "janesmith",
    password: "password456",
}]

