export function getAuctionStatus(startTime, endTime) {
  const now = new Date();

  if (now < new Date(startTime)) {
    return "UPCOMING";
  }

  if (now >= new Date(endTime)) {
    return "ENDED";
  }

  return "ACTIVE";
}