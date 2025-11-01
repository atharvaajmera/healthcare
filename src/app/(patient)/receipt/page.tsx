import Navbar from "@/components/patients/navbar";
const CurrentDate = () => {
  return (
    <time className="text-gray-600 text-sm">
      {new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })}
    </time>
  );
};

export default function ReceiptPage() {
  return (
    <div className=" ">
      <main className=" sm:items-start">
        <Navbar />
        <div className="flex justify-center mt-10">
          <h1 className="text-2xl font-bold mt-0">Medical Receipt</h1>
        </div>
        <div className="bg-white shadow-md rounded-lg p-6 w-full max-w-md flex flex-col items-start mt-6 mx-auto">
          <h2 className="text-xl font-semibold mb-4">
            Download your Medical Receipt here:
          </h2>
          <p className="text-gray-600 mb-2">
            Roll Number : <span className="font-mono">filler</span>
          </p>
          <p className="text-gray-600 mb-2">
            <CurrentDate />
          </p>
          <button className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
            Download Receipt
          </button>
        </div>
      </main>
    </div>
  );
}
