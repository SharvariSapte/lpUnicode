import { TokenBucketLimiter } from "./TokenBucket.js";

export const userBidLimiter = new TokenBucketLimiter({
    capacity: 5,
    refillRate: 1
});

export const auctionBidLimiter = new TokenBucketLimiter({
    capacity: 50,
    refillRate: 10
});

const cleanupInterval = setInterval(() => {
  const maxIdleTime = 30 * 60 * 1000;
  userBidLimiter.cleanup(maxIdleTime);
  auctionBidLimiter.cleanup(maxIdleTime);
}, 5 * 60 * 1000);

cleanupInterval.unref();