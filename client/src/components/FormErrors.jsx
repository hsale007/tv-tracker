export default function FormErrors({ error }) {
  return (
    <div className="bg-red-800/25 text-red-900 py-5 px-6 rounded-2xl">
      {error.issues ? (
        <>
          {error.issues?.length === 1 ? (
            <p> {error.issues[0].message}</p>
          ) : (
            <ul className="list-disc">
              {error.issues?.map((err, index) => (
                <>{err.message && <li key={index}>{err.message}</li>}</>
              ))}
            </ul>
          )}
        </>
      ) : (
        <p> {error.message}</p>
      )}
    </div>
  );
}
