

import React from 'react';
import { Doughnut } from 'react-chartjs-2';

// import the specific chart.js modules you need.
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
    Title,
} from 'chart.js';


// register the modules with chartjs
ChartJS.register(ArcElement , Tooltip , Legend , Title);


//define the resuable salesChart component - it will accept chartData as a prop , which contains the labels and value
const SalesChart  = ({ chartData }) => {
    //structure the data in the format the chart.js expects
    const data = {
        //labels will be array of ticket types name e.g : [VIP , general ]
        labels : chartData.map(item => item.label),
        datasets: [
            {
                label : 'Ticket Sold',
                // data will be an array of corresponding numbers linke [50,120]
                data : chartData.map(item => item.value),
                backgroundColor : [
                    //a color of set of the slices
                    'rgba(255, 99, 132, 0.7)',
                    'rgba(54, 162, 235, 0.7)',
                    'rgba(255, 206, 86, 0.7)',
                    'rgba(75, 192, 192, 0.7)',
                    'rgba(153, 102, 255, 0.7)',
                    'rgba(255, 159, 64, 0.7)',
                ],
                borderColor: [
                    'rgba(255, 99, 132, 1)',
                    'rgba(54, 162, 235, 1)',
                    'rgba(255, 206, 86, 1)',
                    'rgba(75, 192, 192, 1)',
                    'rgba(153, 102, 255, 1)',
                    'rgba(255, 159, 64, 1)',
                ],
                borderWidth: 1,
            },
        ],
    };
    
    //define the options for customizing the chart's appearance and behaviour
    const options = {
        responsive : true,
        plugins :{
            legend:{
                position:'top',
            },
            title:{
                display:true,
                text : 'Tickets sold by Type',
                font : {
                    size : 18
                }
            },
        },
    };

    return <Doughnut data={data} options={options} />



};

export default SalesChart;