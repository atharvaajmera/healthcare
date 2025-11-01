import Navbar from "@/components/admin/navbar";

export default function DoctorSchedulePage() {
  return (
    <div className="">
      <Navbar />
      <div className="flex justify-center mt-10">
        <h1 className="text-2xl font-bold mt-0">Doctor Schedule Management</h1>
      </div>
      <div className="bg-white shadow-md rounded-lg p-6 w-full max-w-md flex flex-col items-start mt-6 mx-auto">
        <form className="w-full">
          <label
            className="block text-gray-700 text-sm font-bold mb-2"
            htmlFor="doctor-name"
          >
            Doctor Name
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="doctor-name"
            type="text"
            placeholder="Enter doctor's name"
          />
          <label
            className="block text-gray-700 text-sm font-bold mb-2 mt-4"
            htmlFor="specialization"
          >
            Specialization
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="specialization"
            type="text"
            placeholder="Enter specialization"
          />
          <label
            className="block text-gray-700 text-sm font-bold mb-2 mt-4"
            htmlFor="availability"
          >
            Availability
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="availability"
            type="text"
            placeholder="e.g., Mon-Fri 9am-5pm"
          />
          <button
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 mt-6"
            type="submit"
          >
            Save
          </button>
        </form>
      </div>
    </div>
  );
}
