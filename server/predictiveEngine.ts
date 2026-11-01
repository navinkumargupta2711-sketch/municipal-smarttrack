import { DelayAnalysis, FilePriority, MunicipalFile } from './types.js';

interface DelayFactors {
  waitingDays: number;
  remainingDeadlineDays: number;
  departmentPendingCount: number;
  officerPendingCount: number;
  historicalAvgDays: number;
  remainingStages: number;
  priority: FilePriority;
}

/**
 * Predictive Delay Engine
 * Transparent, verifiable rule-based governance model designed for Smart India Hackathon (SIH PS000020).
 * Calculates delay risk index, expected turnaround date, and actionable administrative mitigations.
 */
export function calculateDelayAnalysis(
  file: Partial<MunicipalFile>,
  departmentPendingCount: number,
  officerPendingCount: number,
  historicalAvgDays: number = 7.5
): DelayAnalysis {
  const now = new Date();
  const submissionDate = file.submissionDate ? new Date(file.submissionDate) : now;
  const deadlineDate = file.deadlineDate ? new Date(file.deadlineDate) : new Date(now.getTime() + 7 * 86400000);

  // Time elapsed since submission in days
  const elapsedDays = Math.max(0.1, (now.getTime() - submissionDate.getTime()) / (1000 * 60 * 60 * 24));
  // Days remaining until SLA deadline (can be negative if already overdue)
  const daysToDeadline = (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);

  const currentStage = file.currentStage || 1;
  const remainingStages = Math.max(1, 5 - currentStage);

  // Stage baseline weights in days (Municipal stages: Inward -> Scrutiny -> Head Sanction -> Admin Final -> Dispatch)
  const stageWeights: Record<number, number> = {
    1: 1.0,  // Inward & initial verification
    2: 2.5,  // Technical review & scrutiny
    3: 2.0,  // Department Head sanction
    4: 1.5,  // Commissioner / Admin clearance
    5: 0.5,  // Dispatch
  };

  let estimatedRemainingBaseDays = 0;
  for (let s = currentStage; s <= 4; s++) {
    estimatedRemainingBaseDays += stageWeights[s] || 1.5;
  }

  // Workload congestion multipliers
  // Dept workload index: baseline 10 files. Every 5 files over baseline adds 15% latency.
  const deptCongestionFactor = 1 + Math.max(0, (departmentPendingCount - 5) * 0.035);
  // Officer workload index: baseline 2 files. Over 4 files adds 25% latency.
  const officerCongestionFactor = 1 + Math.max(0, (officerPendingCount - 2) * 0.08);

  // Priority acceleration factor
  const priorityMultipliers: Record<FilePriority, number> = {
    urgent: 0.65, // expedited review buffer
    high: 0.85,
    medium: 1.0,
    low: 1.25,
  };
  const prioFactor = priorityMultipliers[file.priority || 'medium'];

  // Total predicted days to finish from now
  const predictedRemainingDays = Math.max(
    0.5,
    Number((estimatedRemainingBaseDays * deptCongestionFactor * officerCongestionFactor * prioFactor).toFixed(1))
  );

  // Expected completion date
  const expectedCompletion = new Date(now.getTime() + predictedRemainingDays * 86400000);

  // Delay calculation: if predicted days > days left to deadline
  const estimatedDelayDays = Number((predictedRemainingDays - daysToDeadline).toFixed(1));

  // Risk Score calculation (0 to 100%)
  let riskScore = 0;
  if (daysToDeadline <= 0) {
    // Already overdue!
    riskScore = Math.min(100, 75 + Math.round(Math.abs(daysToDeadline) * 8));
  } else {
    // Ratio of predicted time vs remaining deadline
    const ratio = predictedRemainingDays / Math.max(0.5, daysToDeadline);
    if (ratio > 1.3) {
      riskScore = Math.min(99, Math.round(70 + (ratio - 1.3) * 20));
    } else if (ratio > 0.9) {
      riskScore = Math.round(40 + (ratio - 0.9) * 75);
    } else {
      riskScore = Math.max(5, Math.round(ratio * 35));
    }
  }

  // Category determination
  let riskCategory: 'low' | 'medium' | 'high' = 'low';
  if (riskScore >= 70) {
    riskCategory = 'high';
  } else if (riskScore >= 40) {
    riskCategory = 'medium';
  } else {
    riskCategory = 'low';
  }

  // Generate transparent contributing reasons
  const reasons: string[] = [];
  if (daysToDeadline < 1 && daysToDeadline >= 0) {
    reasons.push(`Critical deadline: only ${Math.round(daysToDeadline * 24)} hours remaining to SLA target`);
  } else if (daysToDeadline < 0) {
    reasons.push(`SLA Breached: Overdue by ${Math.abs(Math.round(daysToDeadline))} days`);
  }

  if (departmentPendingCount >= 10) {
    reasons.push(`High department backlog (${departmentPendingCount} active files in queue)`);
  } else if (departmentPendingCount >= 6) {
    reasons.push(`Moderate department queue (${departmentPendingCount} pending files)`);
  }

  if (officerPendingCount >= 4) {
    reasons.push(`Assigned officer has heavy load (${officerPendingCount} active files)`);
  }

  if (currentStage === 2 && elapsedDays > 2) {
    reasons.push(`Technical scrutiny stage has taken ${elapsedDays.toFixed(1)} days (exceeds 48h SLA)`);
  } else if (currentStage === 3 && elapsedDays > 3) {
    reasons.push(`Awaiting Department Head sanction for ${elapsedDays.toFixed(1)} days`);
  }

  if (file.priority === 'urgent' && riskScore >= 40) {
    reasons.push(`Urgent priority file requires immediate clearance to prevent citizen disruption`);
  }

  if (reasons.length === 0) {
    reasons.push('Processing timeline is healthy and within municipal turnaround benchmark');
  }

  // Recommend actionable administrative interventions
  let recommendedAction = 'Routine tracking: continue normal workflow progression.';
  if (riskScore >= 75) {
    if (officerPendingCount >= 4) {
      recommendedAction = 'Action Required: Reassign file to an available secondary officer or invoke fast-track desk.';
    } else {
      recommendedAction = 'Urgent Escalation: Escalate immediately to Department Head / Additional Municipal Commissioner.';
    }
  } else if (riskScore >= 50) {
    recommendedAction = 'Cautionary Notice: Issue SLA alert ping to assigned scrutiny desk to prioritize this docket today.';
  }

  return {
    riskScore,
    riskCategory,
    expectedCompletionDate: expectedCompletion.toISOString().split('T')[0],
    estimatedDelayDays: Math.max(0, estimatedDelayDays),
    reasons,
    departmentWorkloadIndex: Number(deptCongestionFactor.toFixed(2)),
    officerWorkloadIndex: Number(officerCongestionFactor.toFixed(2)),
    historicalAvgDays,
    recommendedAction,
  };
}
