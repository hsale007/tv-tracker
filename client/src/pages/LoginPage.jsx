export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center gap-10">
      <h2 className="text-3xl text-white font-bold">
        Sign in to your Tracker account
      </h2>

      <div className="bg-white rounded-2xl w-full p-10 max-w-[600px] mb-50 ">
        <form className="flex flex-col gap-4">
          <div className="relative flex flex-col gap-2">
            <label htmlFor="email" className="text-lg">
              Email Address
            </label>
            <input
              className="w-full rounded-lg pb-1 pt-2 pl-1 border-black border-2 focus:outline-2 focus:-outline-offset-2 focus:outline-solid focus:outline-red-500"
              type="email"
              name="email"
              id="email"
              placeholder="Enter your email"
              autoFocus
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="password" className=" text-xl">
              Password
            </label>
            <input
              className="w-full rounded-lg  pb-1 pt-2 pl-1 border-black border-2 focus:outline-2 focus:-outline-offset-2 focus:outline-solid focus:outline-red-500"
              type="password"
              name="password"
              id="password"
              placeholder="Enter your password"
              required
            />
          </div>
          {/* <div className="relative mb-6m">
            <input type="checkbox" id="remember" />
            <label htmlFor="remember" className="block">
              Remember me for 30 days
            </label>
          </div> */}
          <button
            className="mt-4 w-full bg-rose-400 text-white rounded-lg text-xl font-bold cursor-pointer p-4 hover:opacity-70"
            type="submit"
          >
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
}
