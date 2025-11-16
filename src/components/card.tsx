interface DoctorCardProps {
  doctor: {
    id: string;
    name: string;
    speciality?: string;
    specialty?: string;
    room?: string;
    roomNo?: string;
    start_timing?: string;
    end_timing?: string;
    timing?: string;
    created_at?: string;
    available?: boolean;
  };
}

export default function DoctorCard({ doctor }: DoctorCardProps) {
  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  // Handle both database format (start_timing/end_timing) and local format (timing)
  let timings = '';
  if (doctor.timing) {
    timings = doctor.timing;
  } else if (doctor.start_timing && doctor.end_timing) {
    timings = `${formatTime(doctor.start_timing)} - ${formatTime(doctor.end_timing)}`;
  }

  const specialty = doctor.specialty || doctor.speciality || 'General Physician';
  const room = doctor.roomNo || doctor.room || 'N/A';
  const isAvailable = doctor.available !== false; // Default to true if not specified

  return (
    <div className={`bg-white shadow-md rounded-lg p-6 w-full border-2 ${isAvailable ? 'border-blue-500' : 'border-gray-300'}`}>
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold mt-0">{doctor.name}</h1>
          <h2 className="text-xl font-semibold mb-4 text-blue-600">{specialty}</h2>
        </div>
        {isAvailable && (
          <span className="bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded-full">
            Available
          </span>
        )}
      </div>
      <p className="text-gray-700 mb-2 flex items-center">
        <span className="font-semibold mr-2">📍 Room:</span> {room}
      </p>
      <p className="text-gray-700 mb-4 flex items-center">
        <span className="font-semibold mr-2">🕒 Timings:</span> {timings}
      </p>
      <div className="mt-6">
        <a
          href={`/queue-view?doctorId=${doctor.id}`}
          className={`${isAvailable
              ? 'bg-blue-500 hover:bg-blue-600 text-white'
              : 'bg-gray-300 text-gray-600 cursor-not-allowed'
            } px-4 py-2 rounded inline-block text-center transition-colors`}
        >
          View Queue
        </a>
      </div>
    </div>
  );
}