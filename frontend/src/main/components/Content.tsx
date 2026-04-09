import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import BikeCard from './BikeCard';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import React from 'react';
import { fetchFeaturedBikes, FeaturedBike } from '../../api';

const featuredBikeId = 4;
const compactBikeIds = [1, 7, 10, 5, 3, 9];

function Content() {
    const [bikes, setBikes] = React.useState<FeaturedBike[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState('');

    React.useEffect(() => {
        let isMounted = true;
        setLoading(true);
        setError('');

        fetchFeaturedBikes()
            .then((data) => {
                if (isMounted) {
                    setBikes(data);
                }
            })
            .catch(() => {
                if (isMounted) {
                    setError('Не удалось загрузить карточки велосипедов.');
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

    const featuredBike = bikes.find((bike) => bike.id === featuredBikeId);
    const compactBikes = compactBikeIds
        .map((bikeId) => bikes.find((bike) => bike.id === bikeId))
        .filter((bike): bike is FeaturedBike => Boolean(bike));

    if (loading) {
        return (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 8, gap: 2 }}>
                <CircularProgress />
                <Typography>Загрузка карточек...</Typography>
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
        <Container maxWidth="xl" sx={{ py: 5 }}>
            <Box
                sx={{
                    display: 'grid',
                    gap: 4,
                    gridTemplateColumns: {
                        xs: '1fr',
                        md: 'repeat(3, minmax(220px, 1fr))',
                    },
                    gridTemplateAreas: {
                        xs: `
                            "featured"
                            "card1"
                            "card2"
                            "card3"
                            "card4"
                            "card5"
                            "card6"
                        `,
                        md: `
                            "card1 card2 card3"
                            "featured featured featured"
                            "card4 card5 card6"
                        `,
                    },
                    alignItems: 'stretch',
                }}
            >
                {compactBikes.map((bike, index) => (
                    <Box
                        key={bike.id}
                        sx={{
                            gridArea: `card${index + 1}`,
                            maxWidth: {
                                xs: '100%',
                                md: 260,
                            },
                            width: '100%',
                            justifySelf: 'center',
                        }}
                    >
                        <BikeCard
                            bike={bike}
                            bikeId={bike.id}
                            variant="compact"
                        />
                    </Box>
                ))}

                <Box
                    sx={{
                        gridArea: 'featured',
                        maxWidth: {
                            xs: '100%',
                            md: 820,
                        },
                        width: '100%',
                        justifySelf: 'center',
                        mb: {
                            xs: 0,
                            md: 4,
                        },
                    }}
                >
                    {featuredBike ? (
                        <BikeCard
                            bike={featuredBike}
                            bikeId={featuredBike.id}
                            variant="featured"
                        />
                    ) : (
                        <Typography align="center">Нет данных для центральной карточки.</Typography>
                    )}
                </Box>
            </Box>
        </Container>
    );
}

export default Content;
