import { Router } from 'express'
import prisma from '../prisma.js'

const router = Router()

// Get all qcms
router.get('/', async (req, res) => {
  const qcms = await prisma.qcm.findMany()
  res.json(qcms)
})

// Get qcm by ID
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id)
  const qcm = await prisma.qcm.findUnique({ where: { id } })
  if (!qcm) {
    res.status(404).json({ error: 'QCM not found' })
    return
  }
  res.json(qcm)
})

// Get qcm score by ID
router.get('/:id/result', async (req, res) => {
  const id = parseInt(req.params.id as string)
  const userId: number = res.locals.userId

  const qcm = await prisma.qcm.findUnique({ where: { id } })
  if (!qcm) {
    res.status(404).json({ error: 'QCM not found' })
    return
  }

  const questions = await prisma.question.findMany({
    where: { qcmId: id },
    include: { userAnswers: { where: { userId } } }
  })

  let score = 0
  for (const question of questions) {
    const userAnswer = question.userAnswers[0]
    if (userAnswer && userAnswer.responseId === question.correctResponseId) {
      score++
    }
  }
  res.json({ score })
})

// Get next unanswered question of a QCM for the current user
router.get('/:id/question', async (req, res) => {
  const id = parseInt(req.params.id as string)
  const userId: number = res.locals.userId

  const qcm = await prisma.qcm.findUnique({ where: { id } })
  if (!qcm) return res.status(404).json({ error: 'QCM not found' })

  const nextQuestion = await prisma.question.findFirst({
    where: { qcmId: id, userAnswers: { none: { userId } } },
    include: { responses: true }
  })

  if (!nextQuestion) return res.json({ message: 'QCM completed', question: null })

  res.json(nextQuestion)
})

// Create a QCM with questions
router.post('/', async (req, res) => {
  try {
    const result = await prisma.$transaction(async (tx) => {
      const qcm = await tx.qcm.create({
        data: { title: req.body.title, idQuestion1: 0, idQuestion2: 0, idQuestion4: 0 }
      })

      const questionIds: number[] = []

      for (const q of req.body.questions) {
        const question = await tx.question.create({
          data: {
            text: q.text,
            qcmId: qcm.id,
            correctResponseId: 0,
            responses: { create: q.responses.map((r: { text: string }) => ({ text: r.text })) }
          },
          include: { responses: true }
        })

        const correctResponseId = question.responses[q.correctResponseIndex].id
        await tx.question.update({
          where: { id: question.id },
          data: { correctResponseId }
        })

        questionIds.push(question.id)
      }

      return tx.qcm.update({
        where: { id: qcm.id },
        data: {
          idQuestion1: questionIds[0] ?? 0,
          idQuestion2: questionIds[1] ?? 0,
          idQuestion3: questionIds[2],
          idQuestion4: questionIds[3] ?? 0
        },
        include: { questions: { include: { responses: true } } }
      })
    })

    res.status(201).json(result)
  } catch (error) {
    res.status(500).json({ error: 'Failed to create QCM' })
  }
})

// Delete a QCM and its questions
router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id)
  try {
    await prisma.qcm.delete({ where: { id } })
    res.status(204).send()
  } catch (error: unknown) {
    if ((error as { code?: string })?.code === 'P2025') return res.status(404).json({ error: 'QCM not found' })
    res.status(500).json({ error: 'Failed to delete QCM' })
  }
})

// Submit an answer
router.post('/:id/response', async (req, res) => {
  const qcmId = parseInt(req.params.id as string)
  const userId: number = res.locals.userId
  const responseId = parseInt(req.body.responseId)

  try {
    const response = await prisma.response.findUnique({
      where: { id: responseId },
      include: { question: true }
    })
    if (!response) return res.status(404).json({ error: 'Response not found' })
    if (response.question.qcmId !== qcmId) return res.status(400).json({ error: 'Response does not belong to this QCM' })

    const userAnswer = await prisma.userAnswer.create({
      data: { userId, questionId: response.questionId, responseId }
    })
    res.status(201).json(userAnswer)
  } catch (error: unknown) {
    if ((error as { code?: string })?.code === 'P2002') return res.status(409).json({ error: 'Already answered this question' })
    res.status(500).json({ error: 'Failed to submit answer' })
  }
})

export default router
