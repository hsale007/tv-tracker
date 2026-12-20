import * as z from "zod";

function validateRequest(schema) {
  return (req, res, next) => {
    const results = schema.safeParse(req.body);
    if (!results.success) {
      return res.status(400).json({
        message: "Please enter valid information",
        error: z.flattenError(results.error),
      });
    }
    req.body = results.data;
    next();
  };
}

export { validateRequest };
