import { DataGrid, GridRowsProp, GridColDef } from "@mui/x-data-grid";
import { ruRU } from '@mui/x-data-grid/locales';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';
import React from 'react';
import { CatalogBike, fetchCatalogBikes } from '../../api';

function BikesGrid() {
    const [rows, setRows] = React.useState<GridRowsProp>([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState('');

    React.useEffect(() => {
        let isMounted = true;
        setLoading(true);
        setError('');

        fetchCatalogBikes()
            .then((data) => {
                if (!isMounted) {
                    return;
                }

                const normalizedRows = data.map((bike: CatalogBike) => ({
                    id: bike.id,
                    name: bike.name,
                    brand: bike.brand,
                    category: bike.category,
                    year: bike.year,
                    price: bike.price,
                }));
                setRows(normalizedRows);
            })
            .catch(() => {
                if (isMounted) {
                    setError('Не удалось загрузить список велосипедов.');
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
    }, []);

    const columns: GridColDef[] = [
        { field: 'name', headerName: 'Название', flex: 1},
        { field: 'brand', headerName: 'Бренд', flex: 0.5},
        { field: 'category', headerName: 'Категория', flex: 0.7},
        { field: 'year', headerName: 'Год' },
        { field: 'price', headerName: 'Цена'},
    ];

    if (loading) {
        return (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 8, gap: 2 }}>
                <CircularProgress />
                <Typography>Загрузка списка велосипедов...</Typography>
            </Box>
        );
    }

    if (error) {
        return (
            <Typography align="center" color="error" sx={{ py: 8 }}>
                {error}
            </Typography>
        );
    }

    return (
        <Container maxWidth="lg" sx={{height: '700px', mt: '20px'}}>
            <DataGrid
                localeText={ruRU.components.MuiDataGrid.defaultProps.localeText}
                showToolbar={true}
                rows={rows}
                columns={columns}
            />
        </Container>
    );
}

export default BikesGrid;
