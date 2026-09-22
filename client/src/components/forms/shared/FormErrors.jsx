export default function FormErrors({ error }) {
  console.log("in here");
  console.log(error);
  return (
    <div className="bg-red-800/25 text-error/80 font-content py-5 pl-6 rounded-2xl">
      {error.issues ? (
        <>
          {error.issues?.length === 1 ? (
            <p> {error.issues[0].message}</p>
          ) : (
            <ul className="list-disc pl-3">
              {error.issues?.map((err, index) => (
                <>
                  {err.message && (
                    <li key={err.path?.length > 0 ? err.path[0] : index}>
                      {err.message}
                    </li>
                  )}
                </>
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
