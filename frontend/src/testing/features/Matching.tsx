import { Grid, List, ListItem, ListItemButton, ListItemText } from '@mui/material';
import { useMemo } from 'react';
import SortableList from './SortableList';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { addList } from './quizSlice';
import { QuizTask } from '../../api';

interface ComponentProps {
    index: number,
    tasks: QuizTask[];
}

function Matching({ index, tasks }: ComponentProps) {
    const answers = useMemo(() => {
        const shuffledAnswers = tasks.map((item) => item.answer);

        for (let i = shuffledAnswers.length - 1; i > 0; i -= 1) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffledAnswers[i], shuffledAnswers[j]] = [shuffledAnswers[j], shuffledAnswers[i]];
        }

        return shuffledAnswers;
    }, [tasks]);

    const dispatch = useDispatch();

    // Добавляем список ответов очередного задания в хранилище
    useEffect(() => {
        dispatch(addList({ index, items: answers }));
    }, [answers, dispatch, index]);


    return (
        <Grid container spacing={2}>
            <Grid size={6}>
                <List>
                    {tasks.map((item, index) => (
                        <ListItem key={index}>
                            <ListItemButton
                                sx={{
                                border: '1px solid gray',
                                borderRadius: '5px',
                                textAlign: 'right',
                            }}>
                                <ListItemText primary={item.question} />
                            </ListItemButton>
                        </ListItem>
                    ))}
                </List>
            </Grid>
            <Grid size={6}>
                <SortableList index={index} answers={answers}/>
            </Grid>
        </Grid>
    );
}

export default Matching;
