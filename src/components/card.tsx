// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardFooter,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card"


export default function DoctorCard() {
  return (
    <div className="font-sans grid grid-rows-[40px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">  
        <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start">
            <h1 className="text-2xl font-bold mt-0">Doctors Available-</h1>
            <div className="bg-white shadow-md rounded-lg p-6 w-full max-w-md border-2 border-blue-500">
                <h1 className="text-2xl font-bold mt-0">Dr. 1</h1>
                <h2 className="text-xl font-semibold mb-4">Specialisation</h2>
                <p className="text-gray-600 mb-2">Timings:</p>
                <div className="mt-6">
                    <button className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
                        View Queue    
                    </button>
                </div>
            </div>
        </main>
        <footer className="row-start-3 flex gap-[24px] flex-wrap items-center justify-center mt-auto pt-10">
        </footer>
    </div>
  )
}
