export default function LoginPage() {
  return (
    <div className="w-full h-full flex flex-row justify-center items-center bg-blue-300">
      <div className="w-full md:w-[60%] h-[50%] bg-blue-50 flex flex-col rounded-2xl shadow-2xl p-5">
        <h1 className="text-3xl">Welcome Back</h1>
        <input placeholder="Enter your email" type="email" />
        <input placeholder="Enter your password" type="password" />
        <button>Submit</button>
      </div>
    </div>
  );
}
