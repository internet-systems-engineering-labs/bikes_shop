import Box from '@mui/material/Box';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import { Link as RouterLink, useParams } from 'react-router-dom';
import React from 'react';
import Navbar from '../components/Navbar';
import { fetchFeaturedBike, FeaturedBike } from '../api';

function Bike() {
    const { id } = useParams();
    const parsedId = Number(id);
    const [bike, setBike] = React.useState<FeaturedBike | null>(null);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState('');

    React.useEffect(() => {
        if (!Number.isInteger(parsedId) || parsedId <= 0) {
            setError('Некорректный идентификатор велосипеда.');
            setLoading(false);
            return;
        }

        let isMounted = true;
        setLoading(true);
        setError('');

        fetchFeaturedBike(parsedId)
            .then((item) => {
                if (isMounted) {
                    setBike(item);
                }
            })
            .catch(() => {
                if (isMounted) {
                    setError('Не удалось загрузить данные о велосипеде.');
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
    }, [parsedId]);

    return (
        <Box>
            <Navbar active="" />
            <Container maxWidth="xl" sx={{ mt: 3, mb: 5 }}>
                <Breadcrumbs separator=">" sx={{ mb: 5 }}>
                    <Link
                        component={RouterLink}
                        underline="hover"
                        to="/"
                    >
                        ГЛАВНАЯ
                    </Link>
                    <Typography color="text.primary">
                        {bike?.title || 'Карточка велосипеда'}
                    </Typography>
                </Breadcrumbs>

                {loading ? (
                    <Stack spacing={2} alignItems="center" sx={{ py: 8 }}>
                        <CircularProgress />
                        <Typography>Загрузка данных...</Typography>
                    </Stack>
                ) : error || !bike ? (
                    <Typography align="center" color="error" sx={{ py: 8 }}>
                        {error || 'Велосипед не найден.'}
                    </Typography>
                ) : (
                <Stack spacing={4} alignItems="center">
                    <Typography
                        variant="h4"
                        align="center"
                        sx={{
                            color: 'text.secondary',
                        }}
                    >
                        {bike.title}
                    </Typography>

                    <Box
                        component="img"
                        src={bike.image}
                        alt={bike.title}
                        sx={{
                            width: '100%',
                            maxWidth: 520,
                            height: 'auto',
                            display: 'block',
                        }}
                    />

                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                            gap: 3,
                            alignItems: 'start',
                            width: '100%',
                        }}
                    >
                        {bike.description.map((text, index) => (
                            <Typography
                                key={index}
                                variant="body1"
                                align="justify"
                            >
                                {text}
                            </Typography>
                        ))}
                    </Box>
                </Stack>
                )}
            </Container>
        </Box>
    );
}

export default Bike;
