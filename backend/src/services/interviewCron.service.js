import cron from 'node-cron';
import * as interviewModel from '../models/interviewModels.js';

export const startAbandonStaleInterviewsJob = () => {
  cron.schedule('*/30 * * * * *', async () => {
    try {
      await interviewModel.abandonStaleInterviews();
    } catch (err) {
      console.error('abandonStaleInterviews job failed:', err);
    }
  });
};
