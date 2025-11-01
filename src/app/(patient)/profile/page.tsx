export default function ProfilePage(){
    return (
        <div className="">
            <main className="flex flex-col gap-[10px] row-start-2 items-center sm:items-start">
                <h1 className="text-2xl font-bold mt-0">PHC-Healthcare</h1>
                <form className="flex flex-col gap-4">
                    <label className="flex flex-col">
                        <span className="mb-2">Name</span>
                        <input type="text" className="border p-2 rounded" placeholder="Enter your Name" />
                    </label>
                    <label className="flex flex-col">
                        <span className="mb-2">Email</span>
                        <input type="email" className="border p-2 rounded" placeholder="Enter your email" />
                    </label>
                    <label className="flex flex-col">
                        <span className="mb-2">Password</span>
                        <input type="password" className="border p-2 rounded" placeholder="Enter your password" />
                    </label>
                    <button type="submit" className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600">Log In</button>
                </form>
                <span>
                    <a href="/forgot-password" className="text-blue-500 hover:underline">Forgot Password?</a>
                </span>
                <span>
                    <a href="/register" className="text-blue-500 hover:underline">Register</a>
                </span>
                {/* use google api here */}
            </main>
            <footer className="row-start-3 flex gap-[24px] flex-wrap items-center justify-center mt-auto pt-10">
            </footer>
        </div>
    );
}