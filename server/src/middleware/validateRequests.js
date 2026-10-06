import * as z from "zod";

function validateRequest(schema) {
  return (req, res, next) => {
    // // // console.log("Validating User Input...");
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        message: "Please enter valid information",
        error: z.flattenError(result.error),
      });
    }
    req.body = result.data;
    next();
  };
}

export { validateRequest };
