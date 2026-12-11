export default function FormErrors({ error }) {
  return (
    <div className="bg-auth-error text-auth-error-surface text-sm sm:text-base font-content py-5 pl-6 rounded-2xl">
      {error.issues && error.issues.length > 0 ? (
        <>
          {error.issues.length === 1 ? (
            <p> {error.issues[0].message}</p>
          ) : (
            <ul className="list-disc pl-3 flex flex-col gap-1 sm:gap-2">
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
