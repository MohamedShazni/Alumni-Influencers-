const cron = require('node-cron');
const Bid = require('../models/Bid');

const startCronJobs = () => {
  // Run everyday at 6 PM (0 18 * * *)
  cron.schedule('0 18 * * *', async () => {
    console.log('Running 6 PM cron job to determine Alumni of the Day winner...');
    try {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);

      // Find all bids placed today that are currently winning (there should only be 1)
      const winningBid = await Bid.findOne({ 
        status: 'winning',
        createdAt: { $gte: startOfDay }
      });

      if (winningBid) {
        // Mark as won
        winningBid.status = 'won';
        await winningBid.save();
        
        console.log(`Bid ${winningBid._id} for alumni ${winningBid.alumni} marked as WON (Alumni of the Day).`);

        // Mark all other active bids for today as lost
        await Bid.updateMany(
          { 
            _id: { $ne: winningBid._id },
            createdAt: { $gte: startOfDay },
            status: { $in: ['pending', 'outbid'] }
          },
          { status: 'lost' }
        );
      } else {
        console.log('No winning bids found today.');
      }
    } catch (err) {
      console.error('Error in 6 PM cron job:', err);
    }
  });
};

module.exports = startCronJobs;
