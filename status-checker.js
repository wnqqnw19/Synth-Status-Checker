const axios = require('axios');

async function fetchData() {
    try {
        const miners = [59, 107, 109, 110, 145, 163, 179, 184, 201, 24, 37];

        // Use Promise.all to handle multiple async requests
        const result = await Promise.all(
            miners.map(async (miner) => {
                try {
                    const response = await axios.get(`https://synth.mode.network/validation/miner?uid=${miner}`);
                    const data = response.data;

                    return {
                        uid: miner,
                        validated: data.validated,
                        reason: data.validated ? 'Nice' : data.reason
                    };
                } catch (error) {
                    console.error(`Error fetching data for miner ${miner}:`, error.message);
                    return {
                        uid: miner,
                        validated: false,
                        reason: "Failed to fetch"
                    };
                }
            })
        );

        const currentTime = new Date().toLocaleString();
        console.log("----------------------------------------------------------------------------------------------------------------");
        console.log(`                             Data at: ${currentTime}                                                  `);
        console.log("----------------------------------------------------------------------------------------------------------------");

        console.table(result);

        const response = await axios.get('https://taomarketcap.com/api/subnets/50/metagraph');
        const response_scores = await axios.get('https://synth.mode.network/validation/scores/latest');
        
        const data = response.data;
        const scores = response_scores.data;

        const sortedData = data.sort((a, b) => b.minerPerformance - a.minerPerformance);
        const scoreSortedData = scores.sort((a, b) => b.prompt_score - a.prompt_score);
        const addedGradeScore = scoreSortedData.map((item, index) => ({
            ...item,
            grade: index + 1,
        }));
        const addedGrade = sortedData.map((item, index) => ({
            ...item,
            grade: index + 1,
            score: addedGradeScore.find(scoreItem => scoreItem.miner_uid === item.uid)?.prompt_score,
        }));

        const filteredData = addedGrade.filter((item, index) =>
            [59, 107, 109, 110, 145, 163, 179, 184, 201, 24, 37].includes(item.uid)
        );
        const NewData = filteredData.map(item => ({
            SNID: 50,
            Grade: item.grade,
            UID: item.uid,
            Stake: item.stake,
            Incentive: item.incentive,
            Performance: item.minerPerformance,
            'Daily Tao': item.taoPerDay,
            Score: item.score,
        }));
        const total_stake = filteredData.reduce((acc, item) => acc + item.stake, 0);
        const total_daily = filteredData.reduce((acc, item) => acc + item.taoPerDay, 0);
        const new_total_daily = total_daily;

        const mergeData = [...NewData];
        console.table(mergeData);
        console.log("----------------------------------------------------------------------------------------------------------------");
        console.log(`                             Total   Daily: ${new_total_daily} ?                                     `);
        console.log(`                             Total   Stake: ${total_stake} ?                                           `);
        console.log("----------------------------------------------------------------------------------------------------------------");
    } catch (error) {
        console.error('Error fetching data:', error.message);
    }
}

// Run fetchData every 5 minutes (300000 ms)
setInterval(fetchData, 6000); 
