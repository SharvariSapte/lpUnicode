export class TokenBucketLimiter{
    constructor({capacity, refillRate}){
        if (!Number.isFinite(capacity) || capacity <= 0) {
            throw new Error("Capacity must be a positive finite number");
        }

        if (!Number.isFinite(refillRate) || refillRate <= 0) {
            throw new Error("Refill rate must be a positive finite number");
        }
        this.capacity = capacity;
        this.refillRate = refillRate;
        this.buckets = new Map();
    }
    cleanup(idleTimeout) {
    const now = performance.now();
    for (const [key, bucket] of this.buckets) {
        if (now - bucket.lastActivity > idleTimeout) {
            this.buckets.delete(key);
        }
      }
    }
    
    consume(key, tokensToConsume){
        if (key === undefined || key === null || key === "") {
            throw new Error("Bucket key is required");
        }

        if (!Number.isFinite(tokensToConsume) ||tokensToConsume <= 0 ||tokensToConsume > this.capacity) {
            throw new Error("Invalid token consumption amount");
        }
        const now = performance.now(); //this will not change with system clock changes ensuring more security
        let bucket = this.buckets.get(key);

        if(!bucket){
            bucket = {
              tokens: this.capacity,
              lastRefill: now,
              lastActivity: now
            };
        }

        const elapsedTime = (now-bucket.lastRefill)/1000 //time in seconds divide by 1000
        bucket.tokens = Math.min(
            this.capacity,
            bucket.tokens + (elapsedTime * this.refillRate)
        );

        bucket.lastRefill = now;
        bucket.lastActivity = now;
        this.buckets.set(key, bucket);
        if(bucket.tokens>=tokensToConsume){
            bucket.tokens -= tokensToConsume;
            return {
                allowed : true,
                retryAfter : 0
            };
        }
        
        return {
            allowed: false,
            retryAfter: Math.ceil((tokensToConsume-bucket.tokens)/this.refillRate)
        }
    }
}

