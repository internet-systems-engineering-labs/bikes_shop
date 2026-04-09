import { BarChart } from '@mui/x-charts/BarChart';
import Container from '@mui/material/Container';
import React from 'react';
import SettingChart from './SettingChart';
import { LineChart } from '@mui/x-charts/LineChart';
import { AggregateRow } from '../../api';

type GroupChartProps = {
    data: AggregateRow[];
};

function GroupChart({ data }: GroupChartProps) {
    const [series, setSeries] = React.useState({
        maxPrice: true,
        avgPrice: false,
        minPrice: false,
    });

    const isSingleSeries = Object.values(series).filter(Boolean).length === 1;

    let seriesY = Object.entries(series)
        .filter(item => item[1] === true)
        .map(item => {
            return {
                "dataKey": item[0],
                "label":
                    item[0] === 'maxPrice'
                        ? 'Максимальная цена'
                        : item[0] === 'avgPrice'
                            ? 'Средняя цена'
                            : 'Минимальная цена',
                "barLabel": isSingleSeries ? 'value' as const : undefined,
            }
        });

    const chartSetting = {
        yAxis: [{
            label: 'Цена',
        }],
        height: 400,
    };

    const [isBar, setIsBar] = React.useState(true);

    return(
        <Container maxWidth="lg" sx={{ mt: '20px' }}>
            {isBar ? (
                <BarChart
                    dataset={ data }
                    xAxis={[{ scaleType: 'band', dataKey: 'group' }]}
                    series={ seriesY }
                    slotProps={{
                        legend: {
                            position: { vertical: 'bottom', horizontal: 'center' },
                        },
                    }}
                    {...chartSetting}
                />
            ) : (
                <LineChart
                    dataset={ data }
                    xAxis={[{ scaleType: 'band', dataKey: 'group' }]}
                    series={ seriesY }
                    slotProps={{
                        legend: {
                            position: { vertical: 'bottom', horizontal: 'center' },
                        },
                    }}
                    {...chartSetting}
                />
            )}
            <SettingChart
                series={ series }
                setSeries={ setSeries }
                isBar={ isBar }
                setIsBar={ setIsBar }
            />
        </Container>
    )
}

export default GroupChart;
