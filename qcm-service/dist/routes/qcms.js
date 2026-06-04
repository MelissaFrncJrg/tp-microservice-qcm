import { Router } from 'express';
import prisma from '../prisma.js';
const router = Router();
// Get all qcms
router.get('/', async (req, res) => {
    const qcms = await prisma.qcm.findMany();
    res.json(qcms);
});
// Get qcm by ID
router.get('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    const qcm = await prisma.qcm.findUnique({ where: { id } });
    if (!qcm) {
        res.status(404).json({ error: 'QCM not found' });
        return;
    }
    res.json(qcm);
});
// Get qcm score by ID
router.get('/:id/result', async (req, res) => {
    const id = parseInt(req.params.id);
    const userId = parseInt(req.query.userId);
    const qcm = await prisma.qcm.findUnique({ where: { id } });
    if (!qcm) {
        res.status(404).json({ error: 'QCM not found' });
        return;
    }
    const questions = await prisma.question.findMany({
        where: { qcmId: id },
        include: {
            userAnswers: {
                where: { userId }
            }
        }
    });
    let score = 0;
    for (const question of questions) {
        const userAnswer = question.userAnswers[0];
        if (userAnswer && userAnswer.responseId === question.correctResponseId) {
            score++;
        }
    }
    res.json({ score });
});
// Get next question of a QCM for a specified user
router.get('/:id/question', async (req, res) => {
    const id = parseInt(req.params.id);
    const userId = parseInt(req.query.userId);
    const qcm = await prisma.qcm.findUnique({ where: { id } });
    if (!qcm)
        return res.status(404).json({ error: 'QCM not found' });
    const nextQuestion = await prisma.question.findFirst({
        where: {
            qcmId: id,
            userAnswers: { none: { userId } }
        },
        include: { responses: true }
    });
    if (!nextQuestion)
        return res.json({ message: 'QCM completed', question: null });
    res.json(nextQuestion);
});
// Create a qcm
router.post('/', async (req, res) => {
    try {
        const qcm = await prisma.qcm.create({
            data: {
                title: req.body.title,
                idQuestion1: req.body.idQuestion1,
                idQuestion2: req.body.idQuestion2,
                idQuestion3: req.body.idQuestion3,
                idQuestion4: req.body.idQuestion4
            }
        });
        res.send({ qcm });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to create QCM' });
    }
});
// Delete a qcm
router.delete('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        await prisma.qcm.delete({
            where: { id }
        });
        res.status(204);
    }
    catch (error) {
        res.status(404).json({ error: 'QCM not found' });
    }
});
// Submit an answer
router.post('/:id/response', async (req, res) => {
    const id = parseInt(req.params.id);
    const userId = parseInt(req.query.userId);
    const answer = req.body.answer;
    const question = await prisma.question.findUnique({ where: { id } });
    if (!question)
        return res.status(404).json({ error: 'Question not found' });
    try {
        const userAnswer = await prisma.userAnswer.upsert({
            where: { userId_questionId: { userId, questionId: id } },
            update: { responseId: answer },
            create: {
                userId,
                questionId: id,
                responseId: answer
            }
        });
        res.json(userAnswer);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to submit answer' });
    }
});
// Check qcm service health
router.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});
export default router;
