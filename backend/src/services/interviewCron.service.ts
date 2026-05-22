import cron from 'node-cron';
import * as interviewRespository from '../repository/interview.repository.js';

export const startAbandonStaleInterviewsJob = () => {
  cron.schedule('* * * * *', async () => {
    try {
      await interviewRespository.abandonStaleInterviews();
    } catch (err) {
      console.error('abandonStaleInterviews job failed:', err);
    }
  });
};
