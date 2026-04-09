import { Box, Button, Container, Typography } from '@mui/material';
import CircularProgress from '@mui/material/CircularProgress';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import Matching from './Matching';
import MultipleChoice from './MultipleChoice';
import SingleChoice from './SingleChoice';
import Sorting from './Sorting';
import { setLists } from './quizSlice';
import { fetchQuizzes, QuizItem, QuizTask } from '../../api';

function getShuffledItems(tasks: QuizTask[], type: 'M' | 'S' | 'O' | 'C') {
    if (type === 'O' || type === 'C') {
        return tasks.map(() => '');
    }

    const shuffledAnswers = tasks.map((task) =>
        type === 'M' ? task.answer : task.question
    );

    for (let i = shuffledAnswers.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffledAnswers[i], shuffledAnswers[j]] = [shuffledAnswers[j], shuffledAnswers[i]];
    }

    return shuffledAnswers;
}

function getSortingResult(tasks: QuizTask[], currentList: string[] = []) {
    const correctList = [...tasks]
        .sort((first, second) => Number(first.answer) - Number(second.answer))
        .map((task) => task.question);

    return correctList.reduce((count, question, index) => {
        return count + (question === currentList[index] ? 1 : 0);
    }, 0);
}

function getMultipleChoiceResult(tasks: QuizTask[], currentList: string[] = []) {
    return tasks.reduce((score, task, taskIndex) => {
        const correctOptions = task.answer ? task.answer.split(' | ') : [];
        const selectedOptions = currentList[taskIndex] ? currentList[taskIndex].split(' | ') : [];

        const taskScore = (task.options || []).reduce((count, option) => {
            const shouldBeChecked = correctOptions.includes(option);
            const isChecked = selectedOptions.includes(option);

            return count + (shouldBeChecked === isChecked ? 1 : 0);
        }, 0);

        return score + taskScore;
    }, 0);
}

function getMaxScore(quizItem: QuizItem) {
    if (quizItem.type === 'C') {
        return quizItem.tasks.reduce((count, task) => count + (task.options?.length || 0), 0);
    }

    return quizItem.tasks.length;
}

function Quiz() {
    const dispatch = useDispatch();
    const answerLists = useSelector((state: RootState) => state.lists.lists);
    const [quizItems, setQuizItems] = useState<QuizItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [results, setResults] = useState<number[] | null>(null);

    useEffect(() => {
        let isMounted = true;
        setLoading(true);
        setError('');

        fetchQuizzes()
            .then((data) => {
                if (!isMounted) {
                    return;
                }

                setQuizItems(data);
                dispatch(setLists(data.map((item) => getShuffledItems(item.tasks, item.type))));
            })
            .catch(() => {
                if (isMounted) {
                    setError('Не удалось загрузить вопросы тестирования.');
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
    }, [dispatch]);

    const checkQuiz = () => {
        const newResults = quizItems.map((item, index) => {
            if (item.type === 'S') {
                return getSortingResult(item.tasks, answerLists[index]);
            }

            if (item.type === 'C') {
                return getMultipleChoiceResult(item.tasks, answerLists[index]);
            }

            return item.tasks.reduce((count, task, taskIndex) => {
                return count + (task.answer === answerLists[index]?.[taskIndex] ? 1 : 0);
            }, 0);
        });

        setResults(newResults);
    };

    const restartQuiz = () => {
        dispatch(setLists(quizItems.map((item) => getShuffledItems(item.tasks, item.type))));
        setResults(null);
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 8, gap: 2 }}>
                <CircularProgress />
                <Typography>Загрузка тестов...</Typography>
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
        <Container maxWidth="md">
            {quizItems.map((item, index) => (
                <Box key={item.id} component="section" sx={{ m: 2, p:2 }}>
                    <Typography variant="h5" gutterBottom>
                        {index + 1}. { item.title }
                    </Typography>
                    {item.type === 'M' && <Matching index={index} tasks={item.tasks}/>}
                    {item.type === 'S' && <Sorting index={index} tasks={item.tasks}/>}
                    {item.type === 'O' && <SingleChoice index={index} tasks={item.tasks}/>}
                    {item.type === 'C' && <MultipleChoice index={index} tasks={item.tasks}/>}
                </Box>
            ))}
            <Box sx={{ display: 'flex', justifyContent:'space-around' }}>
                <Button variant="contained" onClick={checkQuiz}>Проверить</Button>
                <Button variant="contained" onClick={restartQuiz}>Начать снова</Button>
            </Box>
            {results && (
                <Box component="section" sx={{ mt: 3, textAlign: 'center' }}>
                    <Typography variant="h5" gutterBottom>
                        Результаты тестирования
                    </Typography>
                    {results.map((correctCount, index) => (
                        <Typography key={quizItems[index].id}>
                            Задание {index + 1}.{' '}
                            {correctCount === getMaxScore(quizItems[index])
                                ? 'Все ответы верные.'
                                : `Набрано баллов: ${correctCount} из ${getMaxScore(quizItems[index])}.`}
                        </Typography>
                    ))}
                </Box>
            )}
        </Container>
    );
}

export default Quiz;
