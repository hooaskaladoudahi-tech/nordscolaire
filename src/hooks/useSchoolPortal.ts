import { useCallback, useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGooglePopup,
  signOutPortal,
} from '../lib/firebase';
import {
  inferCycleFromGradeLevel,
  makeSafeId,
  scoreToCompetency,
} from '../lib/canadianCurriculum';
import type {
  AbsenceRecord,
  BulletinReport,
  CanadianProvince,
  CompetencyLevel,
  GradeLevel,
  HomeworkAssignment,
  RolePerspective,
  SchoolNotification,
  Student,
  TermType,
  UserProfile,
} from '../types/school';

const ADMIN_EMAIL = 'hooaskaladoudahi@gmail.com';

export function useSchoolPortal() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const [students, setStudents] = useState<Student[]>([]);
  const [assignments, setAssignments] = useState<HomeworkAssignment[]>([]);
  const [bulletins, setBulletins] = useState<BulletinReport[]>([]);
  const [absences, setAbsences] = useState<AbsenceRecord[]>([]);
  const [notifications, setNotifications] = useState<SchoolNotification[]>([]);

  const [dataLoading, setDataLoading] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setProfile(null);
        setStudents([]);
        setAssignments([]);
        setBulletins([]);
        setAbsences([]);
        setNotifications([]);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;

    setDataLoading(true);
    const isAdminUser = user.email === ADMIN_EMAIL && user.emailVerified;

    const userRef = doc(db, 'users', user.uid);
    const unsubs: Unsubscribe[] = [];

    const unsubProfile = onSnapshot(
      userRef,
      (snap) => {
        if (snap.exists()) {
          setProfile(snap.data() as UserProfile);
        } else {
          const defaultProfile: UserProfile = {
            uid: user.uid,
            displayName: (user.displayName || 'Utilisateur Portail').slice(0, 100),
            activeRole: 'enseignant',
            province: 'QC',
            notifyParentOnSubmit: true,
            notifyOnGradePublished: true,
            notifyOnAbsence: true,
            lowGradeThreshold: 70,
          };
          setDoc(userRef, {
            ...defaultProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}`));
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${user.uid}`),
    );
    unsubs.push(unsubProfile);

    const buildQuery = (colName: string) =>
      isAdminUser
        ? collection(db, colName)
        : query(collection(db, colName), where('ownerUid', '==', user.uid));

    let loadedCount = 0;
    const markLoaded = () => {
      loadedCount += 1;
      if (loadedCount >= 5) setDataLoading(false);
    };

    unsubs.push(
      onSnapshot(
        buildQuery('students'),
        (snap) => {
          const rows = snap.docs.map((d) => d.data() as Student);
          rows.sort((a, b) => a.fullName.localeCompare(b.fullName, 'fr-CA'));
          setStudents(rows);
          markLoaded();
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'students'),
      ),
    );

    unsubs.push(
      onSnapshot(
        buildQuery('assignments'),
        (snap) => {
          const rows = snap.docs.map((d) => d.data() as HomeworkAssignment);
          rows.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
          setAssignments(rows);
          markLoaded();
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'assignments'),
      ),
    );

    unsubs.push(
      onSnapshot(
        buildQuery('bulletins'),
        (snap) => {
          const rows = snap.docs.map((d) => d.data() as BulletinReport);
          rows.sort((a, b) => a.studentName.localeCompare(b.studentName, 'fr-CA'));
          setBulletins(rows);
          markLoaded();
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'bulletins'),
      ),
    );

    unsubs.push(
      onSnapshot(
        buildQuery('absences'),
        (snap) => {
          const rows = snap.docs.map((d) => d.data() as AbsenceRecord);
          rows.sort((a, b) => b.date.localeCompare(a.date));
          setAbsences(rows);
          markLoaded();
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'absences'),
      ),
    );

    unsubs.push(
      onSnapshot(
        buildQuery('notifications'),
        (snap) => {
          const rows = snap.docs.map((d) => d.data() as SchoolNotification);
          rows.sort((a, b) => {
            if (a.isRead !== b.isRead) return a.isRead ? 1 : -1;
            return b.id.localeCompare(a.id);
          });
          setNotifications(rows);
          markLoaded();
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'notifications'),
      ),
    );

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [authReady, user]);

  // Automatically remove any legacy demo-seeded students if present in Firestore
  useEffect(() => {
    if (!authReady || !user || dataLoading || students.length === 0) return;
    const demoNames = new Set(['Léo Tremblay', 'Maya Bouchard', 'Chloé MacLeod']);
    const demoIds = students
      .filter(
        (s) =>
          demoNames.has(s.fullName) &&
          s.id.startsWith('stu_') &&
          (s.id.endsWith('_1re') || s.id.endsWith('_4e') || s.id.endsWith('_sec3')),
      )
      .map((s) => s.id);

    if (demoIds.length === 0) return;
    const demoIdSet = new Set(demoIds);
    const refs = [
      ...assignments.filter((a) => demoIdSet.has(a.studentId)).map((a) => doc(db, 'assignments', a.id)),
      ...bulletins.filter((b) => demoIdSet.has(b.studentId)).map((b) => doc(db, 'bulletins', b.id)),
      ...absences.filter((ab) => demoIdSet.has(ab.studentId)).map((ab) => doc(db, 'absences', ab.id)),
      ...notifications.filter((n) => demoIdSet.has(n.studentId)).map((n) => doc(db, 'notifications', n.id)),
      ...demoIds.map((id) => doc(db, 'students', id)),
    ];

    const purge = async () => {
      try {
        for (let i = 0; i < refs.length; i += 400) {
          const batch = writeBatch(db);
          for (const ref of refs.slice(i, i + 400)) {
            batch.delete(ref);
          }
          await batch.commit();
        }
      } catch (err) {
        console.error('Demo cleanup error:', err);
      }
    };
    void purge();
  }, [authReady, user, dataLoading, students, assignments, bulletins, absences, notifications]);

  const dispatchNotification = useCallback(
    async (params: {
      student: Pick<Student, 'id' | 'ownerUid' | 'parentUid' | 'studentUid' | 'fullName'>;
      recipientRole: 'parent' | 'eleve' | 'tous';
      category: 'devoir' | 'note' | 'absence' | 'bulletin';
      title: string;
      message: string;
    }) => {
      const id = makeSafeId('not');
      const payload = {
        id,
        ownerUid: params.student.ownerUid,
        parentUid: params.student.parentUid,
        studentUid: params.student.studentUid,
        studentId: params.student.id,
        studentName: params.student.fullName.slice(0, 120),
        recipientRole: params.recipientRole,
        category: params.category,
        title: params.title.slice(0, 160),
        message: params.message.slice(0, 500),
        isRead: false,
        automated: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(doc(db, 'notifications', id), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `notifications/${id}`);
      }
    },
    [],
  );

  const login = useCallback(async () => {
    setErrorBanner(null);
    try {
      await signInWithGooglePopup();
    } catch (err) {
      setErrorBanner(
        err instanceof Error
          ? err.message
          : 'Impossible de finaliser la connexion Google.',
      );
    }
  }, []);

  const logout = useCallback(async () => {
    setSigningOut(true);
    try {
      await signOutPortal();
    } finally {
      setSigningOut(false);
    }
  }, []);

  const updatePreferences = useCallback(
    async (
      updates: Partial<
        Pick<
          UserProfile,
          | 'activeRole'
          | 'province'
          | 'notifyParentOnSubmit'
          | 'notifyOnGradePublished'
          | 'notifyOnAbsence'
          | 'lowGradeThreshold'
          | 'displayName'
        >
      >,
    ) => {
      if (!user) return;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          ...updates,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      }
    },
    [user],
  );

  const setRolePerspective = useCallback(
    (role: RolePerspective) => {
      void updatePreferences({ activeRole: role });
    },
    [updatePreferences],
  );

  const addStudent = useCallback(
    async (input: {
      fullName: string;
      gradeLevel: GradeLevel;
      schoolName: string;
      province: CanadianProvince;
      homeroomTeacher: string;
    }) => {
      if (!user) return;
      setActionBusy(true);
      try {
        const id = makeSafeId('stu');
        const cycle = inferCycleFromGradeLevel(input.gradeLevel);
        const studentDoc: Student = {
          id,
          ownerUid: user.uid,
          parentUid: user.uid,
          studentUid: user.uid,
          fullName: input.fullName.trim().slice(0, 120),
          gradeLevel: input.gradeLevel,
          cycle,
          schoolName: input.schoolName.trim().slice(0, 150),
          province: input.province,
          homeroomTeacher: input.homeroomTeacher.trim().slice(0, 100),
          avatarKey: 'monogram',
        };
        await setDoc(doc(db, 'students', id), {
          ...studentDoc,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        const bulId = makeSafeId('bul');
        await setDoc(doc(db, 'bulletins', bulId), {
          id: bulId,
          ownerUid: user.uid,
          parentUid: user.uid,
          studentUid: user.uid,
          studentId: id,
          studentName: studentDoc.fullName,
          gradeLevel: studentDoc.gradeLevel,
          cycle: studentDoc.cycle,
          schoolYear: '2026-2027',
          term: 'Étape 1',
          overallAverage: 0,
          status: 'brouillon',
          parentAcknowledged: false,
          generalComment: 'Dossier scolaire ouvert pour l’année en cours.',
          subjectSummaries: [],
          absencesCount: 0,
          latesCount: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'students');
      } finally {
        setActionBusy(false);
      }
    },
    [user],
  );

  const deleteStudent = useCallback(
    async (studentId: string) => {
      if (!user) return;
      setActionBusy(true);
      try {
        const refs = [
          ...assignments.filter((a) => a.studentId === studentId).map((a) => doc(db, 'assignments', a.id)),
          ...bulletins.filter((b) => b.studentId === studentId).map((b) => doc(db, 'bulletins', b.id)),
          ...absences.filter((ab) => ab.studentId === studentId).map((ab) => doc(db, 'absences', ab.id)),
          ...notifications.filter((n) => n.studentId === studentId).map((n) => doc(db, 'notifications', n.id)),
          doc(db, 'students', studentId),
        ];

        for (let i = 0; i < refs.length; i += 400) {
          const chunk = refs.slice(i, i + 400);
          const batch = writeBatch(db);
          for (const ref of chunk) {
            batch.delete(ref);
          }
          await batch.commit();
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `students/${studentId}`);
      } finally {
        setActionBusy(false);
      }
    },
    [user, assignments, bulletins, absences, notifications],
  );

  const deleteAllStudents = useCallback(async () => {
    if (!user) return;
    setActionBusy(true);
    try {
      const refs = [
        ...assignments.map((a) => doc(db, 'assignments', a.id)),
        ...bulletins.map((b) => doc(db, 'bulletins', b.id)),
        ...absences.map((ab) => doc(db, 'absences', ab.id)),
        ...notifications.map((n) => doc(db, 'notifications', n.id)),
        ...students.map((s) => doc(db, 'students', s.id)),
      ];

      for (let i = 0; i < refs.length; i += 400) {
        const chunk = refs.slice(i, i + 400);
        const batch = writeBatch(db);
        for (const ref of chunk) {
          batch.delete(ref);
        }
        await batch.commit();
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'students');
    } finally {
      setActionBusy(false);
    }
  }, [user, students, assignments, bulletins, absences, notifications]);

  const deleteAssignment = useCallback(async (assignmentId: string) => {
    setActionBusy(true);
    try {
      await deleteDoc(doc(db, 'assignments', assignmentId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `assignments/${assignmentId}`);
    } finally {
      setActionBusy(false);
    }
  }, []);

  const deleteAbsence = useCallback(async (absenceId: string) => {
    setActionBusy(true);
    try {
      await deleteDoc(doc(db, 'absences', absenceId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `absences/${absenceId}`);
    } finally {
      setActionBusy(false);
    }
  }, []);

  const addAssignment = useCallback(
    async (input: {
      student: Student;
      subject: string;
      title: string;
      instructions: string;
      dueDate: string;
      term: TermType;
      weight: number;
    }) => {
      if (!user) return;
      setActionBusy(true);
      try {
        const id = makeSafeId('asg');
        const payload = {
          id,
          ownerUid: input.student.ownerUid,
          parentUid: input.student.parentUid,
          studentUid: input.student.studentUid,
          studentId: input.student.id,
          studentName: input.student.fullName.slice(0, 120),
          gradeLevel: input.student.gradeLevel,
          cycle: input.student.cycle,
          subject: input.subject.trim().slice(0, 80),
          title: input.title.trim().slice(0, 160),
          instructions: input.instructions.trim().slice(0, 1200),
          dueDate: input.dueDate,
          term: input.term,
          weight: Math.min(100, Math.max(0, Number(input.weight) || 10)),
          status: 'à_faire',
          submittedAt: '',
          studentNote: '',
          grade: -1,
          competencyLevel: 'Non évalué',
          teacherFeedback: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(doc(db, 'assignments', id), payload);

        await dispatchNotification({
          student: input.student,
          recipientRole: 'tous',
          category: 'devoir',
          title: `Nouveau devoir — ${payload.subject} (${input.student.gradeLevel})`,
          message: `« ${payload.title} » ajouté au cahier de devoirs pour le ${payload.dueDate}.`,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'assignments');
      } finally {
        setActionBusy(false);
      }
    },
    [user, dispatchNotification],
  );

  const submitHomework = useCallback(
    async (assignment: HomeworkAssignment, studentNote: string) => {
      setActionBusy(true);
      try {
        const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
        await updateDoc(doc(db, 'assignments', assignment.id), {
          status: 'rendu',
          submittedAt: nowStr,
          studentNote: studentNote.trim().slice(0, 500),
          updatedAt: serverTimestamp(),
        });

        if (profile?.notifyParentOnSubmit !== false) {
          await dispatchNotification({
            student: {
              id: assignment.studentId,
              ownerUid: assignment.ownerUid,
              parentUid: assignment.parentUid,
              studentUid: assignment.studentUid,
              fullName: assignment.studentName,
            },
            recipientRole: 'parent',
            category: 'devoir',
            title: `Devoir rendu — ${assignment.subject}`,
            message: `${assignment.studentName} a remis « ${assignment.title} » (${nowStr}).`,
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `assignments/${assignment.id}`);
      } finally {
        setActionBusy(false);
      }
    },
    [dispatchNotification, profile?.notifyParentOnSubmit],
  );

  const gradeHomework = useCallback(
    async (
      assignment: HomeworkAssignment,
      grade: number,
      competencyLevel: CompetencyLevel,
      teacherFeedback: string,
    ) => {
      setActionBusy(true);
      try {
        const safeGrade = Math.min(100, Math.max(0, Math.round(grade)));
        const resolvedCompetency =
          competencyLevel === 'Non évalué' ? scoreToCompetency(safeGrade) : competencyLevel;
        await updateDoc(doc(db, 'assignments', assignment.id), {
          status: 'corrigé',
          grade: safeGrade,
          competencyLevel: resolvedCompetency,
          teacherFeedback: teacherFeedback.trim().slice(0, 600),
          updatedAt: serverTimestamp(),
        });

        if (profile?.notifyOnGradePublished !== false) {
          const threshold = profile?.lowGradeThreshold ?? 70;
          const isAlert = safeGrade < threshold;
          await dispatchNotification({
            student: {
              id: assignment.studentId,
              ownerUid: assignment.ownerUid,
              parentUid: assignment.parentUid,
              studentUid: assignment.studentUid,
              fullName: assignment.studentName,
            },
            recipientRole: 'tous',
            category: 'note',
            title: isAlert
              ? `Note sous le seuil (${safeGrade} %) — ${assignment.subject}`
              : `Note publiée (${safeGrade} %) — ${assignment.subject}`,
            message: `${assignment.studentName} : ${safeGrade} % (${resolvedCompetency}) pour « ${assignment.title} ».`,
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `assignments/${assignment.id}`);
      } finally {
        setActionBusy(false);
      }
    },
    [dispatchNotification, profile?.lowGradeThreshold, profile?.notifyOnGradePublished],
  );

  const logAbsence = useCallback(
    async (input: {
      student: Student;
      date: string;
      period: string;
      type: 'absence' | 'retard';
      status: 'non_justifiée' | 'justifiée';
      justificationReason: string;
    }) => {
      if (!user) return;
      setActionBusy(true);
      try {
        const id = makeSafeId('abs');
        await setDoc(doc(db, 'absences', id), {
          id,
          ownerUid: input.student.ownerUid,
          parentUid: input.student.parentUid,
          studentUid: input.student.studentUid,
          studentId: input.student.id,
          studentName: input.student.fullName.slice(0, 120),
          gradeLevel: input.student.gradeLevel,
          date: input.date,
          period: input.period.trim().slice(0, 60),
          type: input.type,
          status: input.status,
          justificationReason: input.justificationReason.trim().slice(0, 400),
          recordedBy: (profile?.displayName || 'Direction scolaire').slice(0, 100),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        if (profile?.notifyOnAbsence !== false) {
          await dispatchNotification({
            student: input.student,
            recipientRole: 'tous',
            category: 'absence',
            title: `${input.type === 'absence' ? 'Absence' : 'Retard'} enregistré — ${input.student.gradeLevel}`,
            message: `${input.student.fullName} : ${input.type} le ${input.date} (${input.period}). ${
              input.status === 'non_justifiée'
                ? 'Justification parentale requise dans le portail.'
                : 'Justifiée au dossier.'
            }`,
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'absences');
      } finally {
        setActionBusy(false);
      }
    },
    [user, profile?.displayName, profile?.notifyOnAbsence, dispatchNotification],
  );

  const justifyAbsence = useCallback(
    async (absence: AbsenceRecord, reason: string) => {
      setActionBusy(true);
      try {
        await updateDoc(doc(db, 'absences', absence.id), {
          status: 'justifiée',
          justificationReason: reason.trim().slice(0, 400),
          updatedAt: serverTimestamp(),
        });

        await dispatchNotification({
          student: {
            id: absence.studentId,
            ownerUid: absence.ownerUid,
            parentUid: absence.parentUid,
            studentUid: absence.studentUid,
            fullName: absence.studentName,
          },
          recipientRole: 'tous',
          category: 'absence',
          title: `Absence justifiée au portail — ${absence.studentName}`,
          message: `Justification enregistrée pour le ${absence.date} (${absence.period}) : ${reason.trim().slice(0, 200)}`,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `absences/${absence.id}`);
      } finally {
        setActionBusy(false);
      }
    },
    [dispatchNotification],
  );

  const createBulletin = useCallback(
    async (student: Student, term: TermType, schoolYear: string) => {
      setActionBusy(true);
      try {
        const bulId = makeSafeId('bul');
        await setDoc(doc(db, 'bulletins', bulId), {
          id: bulId,
          ownerUid: student.ownerUid,
          parentUid: student.parentUid,
          studentUid: student.studentUid,
          studentId: student.id,
          studentName: student.fullName,
          gradeLevel: student.gradeLevel,
          cycle: student.cycle,
          schoolYear: schoolYear.trim().slice(0, 20) || '2026-2027',
          term,
          overallAverage: 0,
          status: 'brouillon',
          parentAcknowledged: false,
          generalComment: 'Évaluation de l’étape ouverte.',
          subjectSummaries: [],
          absencesCount: absences.filter(
            (ab) => ab.studentId === student.id && ab.type === 'absence',
          ).length,
          latesCount: absences.filter(
            (ab) => ab.studentId === student.id && ab.type === 'retard',
          ).length,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'bulletins');
      } finally {
        setActionBusy(false);
      }
    },
    [absences],
  );

  const updateBulletin = useCallback(
    async (
      bulletin: BulletinReport,
      updates: Partial<
        Pick<
          BulletinReport,
          'overallAverage' | 'generalComment' | 'subjectSummaries' | 'absencesCount' | 'latesCount'
        >
      >,
    ) => {
      setActionBusy(true);
      try {
        await updateDoc(doc(db, 'bulletins', bulletin.id), {
          ...updates,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `bulletins/${bulletin.id}`);
      } finally {
        setActionBusy(false);
      }
    },
    [],
  );

  const publishBulletin = useCallback(
    async (bulletin: BulletinReport) => {
      setActionBusy(true);
      try {
        await updateDoc(doc(db, 'bulletins', bulletin.id), {
          status: 'publié',
          updatedAt: serverTimestamp(),
        });

        await dispatchNotification({
          student: {
            id: bulletin.studentId,
            ownerUid: bulletin.ownerUid,
            parentUid: bulletin.parentUid,
            studentUid: bulletin.studentUid,
            fullName: bulletin.studentName,
          },
          recipientRole: 'tous',
          category: 'bulletin',
          title: `Bulletin officiel publié — ${bulletin.term} (${bulletin.gradeLevel})`,
          message: `Le bulletin de ${bulletin.studentName} (moyenne ${bulletin.overallAverage} %) est disponible pour signature parentale.`,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `bulletins/${bulletin.id}`);
      } finally {
        setActionBusy(false);
      }
    },
    [dispatchNotification],
  );

  const acknowledgeBulletin = useCallback(async (bulletin: BulletinReport) => {
    setActionBusy(true);
    try {
      await updateDoc(doc(db, 'bulletins', bulletin.id), {
        parentAcknowledged: true,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `bulletins/${bulletin.id}`);
    } finally {
      setActionBusy(false);
    }
  }, []);

  const markNotificationRead = useCallback(async (notificationId: string) => {
    try {
      await updateDoc(doc(db, 'notifications', notificationId), {
        isRead: true,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `notifications/${notificationId}`);
    }
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    const unread = notifications.filter((n) => !n.isRead);
    if (unread.length === 0) return;
    try {
      const batch = writeBatch(db);
      for (const n of unread) {
        batch.update(doc(db, 'notifications', n.id), {
          isRead: true,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'notifications');
    }
  }, [notifications]);

  return {
    user,
    authReady,
    profile,
    students,
    assignments,
    bulletins,
    absences,
    notifications,
    dataLoading,
    actionBusy,
    signingOut,
    errorBanner,
    login,
    logout,
    setRolePerspective,
    updatePreferences,
    addStudent,
    deleteStudent,
    deleteAllStudents,
    addAssignment,
    deleteAssignment,
    submitHomework,
    gradeHomework,
    logAbsence,
    deleteAbsence,
    justifyAbsence,
    createBulletin,
    updateBulletin,
    publishBulletin,
    acknowledgeBulletin,
    markNotificationRead,
    markAllNotificationsRead,
  };
}
