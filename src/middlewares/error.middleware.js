export const errorMiddleware = (err, req, res, next) => {
  console.error(err); // you still see the real error in your terminal

  if (err.code === "23514") {
    return res.status(400).json({
      message: "Invalid data: price and tickets cannot be negative",
    });
  }

  res.status(500).json({ message: "Something went wrong" });
};
