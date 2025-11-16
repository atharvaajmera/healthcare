import DoctorCard from "@/components/card";
import Navbar from "@/components/patients/navbar";
import { getDoctors } from "@/data";

const fetchDoctorData = async () => {
  const doctors = await getDoctors();
  return doctors;
}

export default async function Doctor() {
  const doctors = await fetchDoctorData();

  return (
    <div className="">
      <Navbar />
      <div className="container mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6 text-center">Available Doctors</h1>
        <div className="flex flex-col items-center gap-6 max-w-2xl mx-auto">
          {doctors.map((doctor) => (
            <DoctorCard
              key={doctor.id}
              doctor={doctor}
            />
          ))}
        </div>
        {doctors.length === 0 && (
          <p className="text-center text-gray-500 mt-8">No doctors available at the moment.</p>
        )}
      </div>
    </div>
  );
}