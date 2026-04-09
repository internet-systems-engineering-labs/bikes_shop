import Select, { SelectChangeEvent } from '@mui/material/Select';
import Box from '@mui/material/Box';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import * as React from 'react';
import GroupGrid from './components/GroupGrid';
import GroupChart from './components/GroupChart';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import { AggregateRow, fetchAggregateRows } from '../api';

type tSelect = "Бренд" | "Год" | "Категория";

const GROUP_MAPPING: Record<tSelect, 'brand' | 'year' | 'category'> = {
    'Бренд': 'brand',
    'Год': 'year',
    'Категория': 'category',
};

function Chart() {
    const [group, setGroup] = React.useState<tSelect>("Бренд");
    const [groupData, setGroupData] = React.useState<AggregateRow[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState('');

    const handleChange = (event: SelectChangeEvent) => {
        const value = event.target.value as tSelect;
        setGroup(value);
    }

    React.useEffect(() => {
        let isMounted = true;
        setLoading(true);
        setError('');

        fetchAggregateRows(GROUP_MAPPING[group])
            .then((data) => {
                if (isMounted) {
                    setGroupData(data);
                }
            })
            .catch(() => {
                if (isMounted) {
                    setError('Не удалось загрузить данные для графика.');
                }
            })
            .finally(() => {
                if (isMounted) {
                    setLoading(false);
                }
            });

        return () => {
            isMounted = false;
        };
    }, [group]);

    return (
        <div>
            <Navbar active="charts" />
            <Box sx={{ width: "200px", mt: "20px", mx: "auto" }}>
            <FormControl fullWidth>
                <InputLabel> Группировать по </InputLabel>
                <Select
                    id="select-group"
                    value={ group }
                    label="Группировать по"
                    onChange={ handleChange }
                >
                    <MenuItem value="Бренд"> Бренду </MenuItem>
                    <MenuItem value="Год"> Году </MenuItem>
                    <MenuItem value="Категория"> Категории </MenuItem>
                </Select>
            </FormControl>
            </Box>
            {loading ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 8, gap: 2 }}>
                    <CircularProgress />
                    <Typography>Загрузка агрегированных данных...</Typography>
                </Box>
            ) : error ? (
                <Typography align="center" color="error" sx={{ py: 8 }}>
                    {error}
                </Typography>
            ) : (
                <>
                    <GroupChart data={groupData} />
                    <GroupGrid data={groupData} />
                </>
            )}
            <Footer />
        </div>
    );
}

export default Chart;
