import 'dotenv/config';
import { PrismaClient, BodyArea } from '@prisma/client';
import bcrypt from 'bcryptjs';
import {
  SYMPTOM_CATEGORIES_SEED,
  SYMPTOMS_SEED,
  DISEASES_SEED,
  ARTICLES_SEED,
  MEDICINES_SEED,
  FIRST_AID_PROTOCOLS_SEED,
} from '../src/data/govtMedicalCatalog';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Checking CareConnect database seed state...');

  if (process.env.FORCE_SEED !== 'true') {
    const [diseaseCount, medicineCount, firstAidCount] = await Promise.all([
      prisma.disease.count(),
      prisma.medicineInfo.count(),
      prisma.firstAidProtocol.count(),
    ]);
    if (diseaseCount >= DISEASES_SEED.length && medicineCount >= MEDICINES_SEED.length && firstAidCount >= FIRST_AID_PROTOCOLS_SEED.length) {
      console.log(`✅ Database already seeded (${diseaseCount} diseases, ${medicineCount} medicines, ${firstAidCount} first-aid protocols). Skipping.`);
      return;
    }
  }

  console.log('🌱 Starting CareConnect Official Government Medical Dataset Seeding...');

  const adminPasswordPlain = process.env.ADMIN_INITIAL_PASSWORD || 'AdminPassword123!';
  const adminPassword = await bcrypt.hash(adminPasswordPlain, 10);

  // 1. Ensure Admin Account Exists
  const admin = await prisma.user.upsert({
    where: { email: 'admin@careconnect.health' },
    update: {},
    create: {
      email: 'admin@careconnect.health',
      passwordHash: adminPassword,
      role: 'ADMIN',
      profile: {
        create: {
          fullName: 'CareConnect Clinical Administrator',
          city: 'Pune',
          state: 'Maharashtra',
        },
      },
    },
  });
  console.log(`🛡️ Admin account ready: ${admin.email}`);

  // 2. Seed Symptom Categories
  for (const cat of SYMPTOM_CATEGORIES_SEED) {
    await prisma.symptomCategory.upsert({
      where: { id: cat.id },
      update: { name: cat.name, description: cat.description },
      create: { id: cat.id, name: cat.name, description: cat.description },
    });
  }
  console.log(`📋 Seeded ${SYMPTOM_CATEGORIES_SEED.length} symptom categories.`);

  // 3. Seed Symptoms
  for (const sym of SYMPTOMS_SEED) {
    await prisma.symptom.upsert({
      where: { id: sym.id },
      update: {
        name: sym.name,
        categoryId: sym.category,
        bodyArea: sym.bodyArea as BodyArea,
        description: sym.description,
        isRedFlag: sym.isRedFlag,
        commonQuestions: sym.commonQuestions ?? [],
      },
      create: {
        id: sym.id,
        name: sym.name,
        categoryId: sym.category,
        bodyArea: sym.bodyArea as BodyArea,
        description: sym.description,
        isRedFlag: sym.isRedFlag,
        commonQuestions: sym.commonQuestions ?? [],
      },
    });
  }
  console.log(`🩺 Seeded ${SYMPTOMS_SEED.length} clinical symptoms.`);

  // 4. Seed Diseases, Weighted Symptoms, Precautions & Official References
  for (const dis of DISEASES_SEED) {
    await prisma.disease.upsert({
      where: { id: dis.id },
      update: {
        name: dis.name,
        category: dis.category,
        overview: dis.overview,
        causes: dis.causes,
        riskFactors: dis.riskFactors,
        warningSigns: dis.warningSigns,
        generalCare: dis.generalCare,
        consultSpecialist: dis.consultSpecialist,
        reviewedBy: dis.reviewedBy,
        lastReviewedDate: new Date(dis.lastReviewedDate),
      },
      create: {
        id: dis.id,
        name: dis.name,
        category: dis.category,
        overview: dis.overview,
        causes: dis.causes,
        riskFactors: dis.riskFactors,
        warningSigns: dis.warningSigns,
        generalCare: dis.generalCare,
        consultSpecialist: dis.consultSpecialist,
        reviewedBy: dis.reviewedBy,
        lastReviewedDate: new Date(dis.lastReviewedDate),
      },
    });

    // Replace disease-symptom weights cleanly
    await prisma.diseaseSymptom.deleteMany({ where: { diseaseId: dis.id } });
    for (const sw of dis.symptomWeights) {
      await prisma.diseaseSymptom.create({
        data: {
          diseaseId: dis.id,
          symptomId: sw.symptomId,
          weight: sw.weight,
          isMandatory: Boolean(sw.isMandatory),
        },
      });
    }

    // Replace precautions cleanly
    await prisma.diseasePrecaution.deleteMany({ where: { diseaseId: dis.id } });
    for (let i = 0; i < dis.prevention.length; i++) {
      await prisma.diseasePrecaution.create({
        data: {
          diseaseId: dis.id,
          description: dis.prevention[i],
          order: i + 1,
        },
      });
    }

    // Replace official references cleanly
    await prisma.medicalReference.deleteMany({ where: { diseaseId: dis.id } });
    for (const ref of dis.references) {
      await prisma.medicalReference.create({
        data: {
          diseaseId: dis.id,
          sourceName: ref.sourceName,
          url: ref.url,
        },
      });
    }
  }
  console.log(`📚 Seeded ${DISEASES_SEED.length} government-referenced diseases with weighted clinical matrices.`);

  // 5. Seed Health Awareness Articles
  for (const art of ARTICLES_SEED) {
    await prisma.healthArticle.upsert({
      where: { slug: art.slug },
      update: {
        title: art.title,
        category: art.category,
        summary: art.summary,
        content: art.content,
        author: art.author,
        reviewedBy: art.reviewedBy,
        reviewDate: art.reviewDate ? new Date(art.reviewDate) : null,
        sourceReferences: art.sourceReferences,
        readTimeMinutes: art.readTimeMinutes,
        isFeatured: art.isFeatured,
        isPublished: true,
      },
      create: {
        id: art.id,
        title: art.title,
        slug: art.slug,
        category: art.category,
        summary: art.summary,
        content: art.content,
        author: art.author,
        reviewedBy: art.reviewedBy,
        reviewDate: art.reviewDate ? new Date(art.reviewDate) : null,
        sourceReferences: art.sourceReferences,
        readTimeMinutes: art.readTimeMinutes,
        isFeatured: art.isFeatured,
        isPublished: true,
        publishedAt: new Date(art.publishedAt),
      },
    });
  }
  console.log(`📰 Seeded ${ARTICLES_SEED.length} official health awareness articles.`);

  // 6. Seed NLEM / Jan Aushadhi Medicine Information
  for (const med of MEDICINES_SEED) {
    await prisma.medicineInfo.upsert({
      where: { id: med.id },
      update: {
        genericName: med.genericName,
        category: med.category,
        activeIngredient: med.activeIngredient,
        generalPurpose: med.generalPurpose,
        commonPrecautions: med.commonPrecautions,
        possibleSideEffects: med.possibleSideEffects,
        storageInfo: med.storageInfo,
        prescriptionStatus: med.prescriptionStatus,
        relatedConditions: med.relatedConditions,
        sourceName: med.sourceName,
        sourceUrl: med.sourceUrl,
        lastReviewedDate: new Date(med.lastReviewedDate),
      },
      create: {
        id: med.id,
        genericName: med.genericName,
        category: med.category,
        activeIngredient: med.activeIngredient,
        generalPurpose: med.generalPurpose,
        commonPrecautions: med.commonPrecautions,
        possibleSideEffects: med.possibleSideEffects,
        storageInfo: med.storageInfo,
        prescriptionStatus: med.prescriptionStatus,
        relatedConditions: med.relatedConditions,
        sourceName: med.sourceName,
        sourceUrl: med.sourceUrl,
        lastReviewedDate: new Date(med.lastReviewedDate),
      },
    });
  }
  console.log(`💊 Seeded ${MEDICINES_SEED.length} NLEM / Jan Aushadhi medicine references.`);

  // 7. Seed First Aid Protocols
  for (const fa of FIRST_AID_PROTOCOLS_SEED) {
    await prisma.firstAidProtocol.upsert({
      where: { id: fa.id },
      update: {
        title: fa.title,
        category: fa.category,
        urgencyLevel: fa.urgencyLevel,
        summary: fa.summary,
        doSteps: fa.doSteps,
        dontSteps: fa.dontSteps,
        whenToCallEmergency: fa.whenToCallEmergency,
        sourceName: fa.sourceName,
        sourceUrl: fa.sourceUrl,
        lastReviewedDate: new Date(fa.lastReviewedDate),
      },
      create: {
        id: fa.id,
        title: fa.title,
        category: fa.category,
        urgencyLevel: fa.urgencyLevel,
        summary: fa.summary,
        doSteps: fa.doSteps,
        dontSteps: fa.dontSteps,
        whenToCallEmergency: fa.whenToCallEmergency,
        sourceName: fa.sourceName,
        sourceUrl: fa.sourceUrl,
        lastReviewedDate: new Date(fa.lastReviewedDate),
      },
    });
  }
  console.log(`🩹 Seeded ${FIRST_AID_PROTOCOLS_SEED.length} WHO / MoHFW / NDMA first-aid protocols.`);

  // 8. Record Rule Version
  const existingRule = await prisma.assessmentRuleVersion.findFirst({ where: { version: '2.0.0' } });
  if (!existingRule) {
    await prisma.assessmentRuleVersion.create({
      data: {
        version: '2.0.0',
        description: 'Official MoHFW/NCVBDC/NCDC/NTEP/ICMR/WHO weighted clinical matrix + comorbidity/NSAID safety alerts',
        approvedBy: 'CareConnect Clinical Governance',
        isActive: true,
        rulesJson: {
          diseaseCount: DISEASES_SEED.length,
          symptomCount: SYMPTOMS_SEED.length,
          redFlagCount: SYMPTOMS_SEED.filter((s) => s.isRedFlag).length,
        },
      },
    });
  }

  console.log('✅ Official Government Medical Dataset Seeding Complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
