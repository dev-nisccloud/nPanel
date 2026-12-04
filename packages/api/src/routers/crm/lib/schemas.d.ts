/**
 * CRM Validation Schemas
 *
 * Centralized Zod schemas for input validation across all CRM endpoints
 */
import { z } from "zod";
export declare const idSchema: z.ZodString;
export declare const paginationSchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
}, z.core.$strip>;
export declare const searchSchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    search: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const customFieldsSchema: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
/** Accepts a Date or an ISO string. JSON transport does not preserve Date instances. */
export declare const optionalDateSchema: z.ZodPreprocess<z.ZodOptional<z.ZodUnion<readonly [z.ZodCoercedDate<unknown>, z.ZodNull]>>, unknown>;
export declare const dateRangeSchema: z.ZodObject<{
    from: z.ZodPreprocess<z.ZodOptional<z.ZodUnion<readonly [z.ZodCoercedDate<unknown>, z.ZodNull]>>, unknown>;
    to: z.ZodPreprocess<z.ZodOptional<z.ZodUnion<readonly [z.ZodCoercedDate<unknown>, z.ZodNull]>>, unknown>;
}, z.core.$strip>;
export declare const createCompanySchema: z.ZodObject<{
    name: z.ZodString;
    website: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    industry: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    size: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    description: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    email: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    phone: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    addressLine1: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    addressLine2: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    city: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    state: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    country: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    postalCode: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    linkedinUrl: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    twitterUrl: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    facebookUrl: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    annualRevenue: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    customFields: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    ownerId: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const updateCompanySchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    website: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    industry: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    size: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    description: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    email: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    phone: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    addressLine1: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    addressLine2: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    city: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    state: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    country: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    postalCode: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    linkedinUrl: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    twitterUrl: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    facebookUrl: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    annualRevenue: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    customFields: z.ZodOptional<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>;
    ownerId: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    id: z.ZodString;
}, z.core.$strip>;
export declare const listCompaniesSchema: z.ZodObject<{
    industry: z.ZodOptional<z.ZodString>;
    size: z.ZodOptional<z.ZodString>;
    ownerId: z.ZodOptional<z.ZodString>;
    isActive: z.ZodOptional<z.ZodBoolean>;
    tags: z.ZodOptional<z.ZodArray<z.ZodString>>;
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    search: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const createContactSchema: z.ZodObject<{
    firstName: z.ZodString;
    lastName: z.ZodString;
    title: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    companyId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    email: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    phone: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    mobilePhone: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    whatsapp: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    addressLine1: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    addressLine2: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    city: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    state: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    country: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    postalCode: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    linkedinUrl: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    twitterUrl: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    facebookUrl: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    department: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    seniority: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    leadSource: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    leadStatus: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    customFields: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    ownerId: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const updateContactSchema: z.ZodObject<{
    firstName: z.ZodOptional<z.ZodString>;
    lastName: z.ZodOptional<z.ZodString>;
    title: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    companyId: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    email: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    phone: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    mobilePhone: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    whatsapp: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    addressLine1: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    addressLine2: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    city: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    state: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    country: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    postalCode: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    linkedinUrl: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    twitterUrl: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    facebookUrl: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    department: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    seniority: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    leadSource: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    leadStatus: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    customFields: z.ZodOptional<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>;
    ownerId: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    id: z.ZodString;
}, z.core.$strip>;
export declare const listContactsSchema: z.ZodObject<{
    companyId: z.ZodOptional<z.ZodString>;
    withoutCompany: z.ZodOptional<z.ZodBoolean>;
    ownerId: z.ZodOptional<z.ZodString>;
    leadStatus: z.ZodOptional<z.ZodString>;
    leadSource: z.ZodOptional<z.ZodString>;
    isActive: z.ZodOptional<z.ZodBoolean>;
    tags: z.ZodOptional<z.ZodArray<z.ZodString>>;
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    search: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const createDealSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    companyId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    primaryContactId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    pipelineId: z.ZodString;
    stageId: z.ZodString;
    amount: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    currency: z.ZodDefault<z.ZodString>;
    probability: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    expectedCloseDate: z.ZodPreprocess<z.ZodOptional<z.ZodUnion<readonly [z.ZodCoercedDate<unknown>, z.ZodNull]>>, unknown>;
    customFields: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    ownerId: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const updateDealSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    companyId: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    primaryContactId: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    pipelineId: z.ZodOptional<z.ZodString>;
    stageId: z.ZodOptional<z.ZodString>;
    amount: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    currency: z.ZodOptional<z.ZodDefault<z.ZodString>>;
    probability: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodNumber>>>;
    expectedCloseDate: z.ZodOptional<z.ZodPreprocess<z.ZodOptional<z.ZodUnion<readonly [z.ZodCoercedDate<unknown>, z.ZodNull]>>, unknown>>;
    customFields: z.ZodOptional<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>;
    ownerId: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    id: z.ZodString;
}, z.core.$strip>;
export declare const updateDealStageSchema: z.ZodObject<{
    id: z.ZodString;
    stageId: z.ZodString;
    reason: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const closeDealSchema: z.ZodObject<{
    id: z.ZodString;
    isWon: z.ZodBoolean;
    lostReason: z.ZodOptional<z.ZodString>;
    actualCloseDate: z.ZodPreprocess<z.ZodOptional<z.ZodUnion<readonly [z.ZodCoercedDate<unknown>, z.ZodNull]>>, unknown>;
}, z.core.$strip>;
export declare const listDealsSchema: z.ZodObject<{
    companyId: z.ZodOptional<z.ZodString>;
    contactId: z.ZodOptional<z.ZodString>;
    pipelineId: z.ZodOptional<z.ZodString>;
    stageId: z.ZodOptional<z.ZodString>;
    ownerId: z.ZodOptional<z.ZodString>;
    isActive: z.ZodOptional<z.ZodBoolean>;
    isClosed: z.ZodOptional<z.ZodBoolean>;
    isWon: z.ZodOptional<z.ZodBoolean>;
    expectedCloseDateFrom: z.ZodPreprocess<z.ZodOptional<z.ZodUnion<readonly [z.ZodCoercedDate<unknown>, z.ZodNull]>>, unknown>;
    expectedCloseDateTo: z.ZodPreprocess<z.ZodOptional<z.ZodUnion<readonly [z.ZodCoercedDate<unknown>, z.ZodNull]>>, unknown>;
    amountMin: z.ZodOptional<z.ZodNumber>;
    amountMax: z.ZodOptional<z.ZodNumber>;
    tags: z.ZodOptional<z.ZodArray<z.ZodString>>;
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    search: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const activityTypeSchema: z.ZodEnum<{
    custom: "custom";
    email: "email";
    note: "note";
    task: "task";
    call: "call";
    meeting: "meeting";
    linkedin_message: "linkedin_message";
    whatsapp: "whatsapp";
    sms: "sms";
}>;
export declare const createActivitySchema: z.ZodObject<{
    activityType: z.ZodEnum<{
        custom: "custom";
        email: "email";
        note: "note";
        task: "task";
        call: "call";
        meeting: "meeting";
        linkedin_message: "linkedin_message";
        whatsapp: "whatsapp";
        sms: "sms";
    }>;
    subject: z.ZodString;
    description: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    contactId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    companyId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    dealId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    duration: z.ZodNullable<z.ZodOptional<z.ZodNumber>>;
    location: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    scheduledAt: z.ZodPreprocess<z.ZodOptional<z.ZodUnion<readonly [z.ZodCoercedDate<unknown>, z.ZodNull]>>, unknown>;
    participants: z.ZodOptional<z.ZodArray<z.ZodObject<{
        userId: z.ZodOptional<z.ZodString>;
        email: z.ZodOptional<z.ZodString>;
        name: z.ZodOptional<z.ZodString>;
        role: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
    outcome: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    customFields: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, z.core.$strip>;
export declare const updateActivitySchema: z.ZodObject<{
    activityType: z.ZodOptional<z.ZodEnum<{
        custom: "custom";
        email: "email";
        note: "note";
        task: "task";
        call: "call";
        meeting: "meeting";
        linkedin_message: "linkedin_message";
        whatsapp: "whatsapp";
        sms: "sms";
    }>>;
    subject: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    contactId: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    companyId: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    dealId: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    duration: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodNumber>>>;
    location: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    scheduledAt: z.ZodOptional<z.ZodPreprocess<z.ZodOptional<z.ZodUnion<readonly [z.ZodCoercedDate<unknown>, z.ZodNull]>>, unknown>>;
    participants: z.ZodOptional<z.ZodOptional<z.ZodArray<z.ZodObject<{
        userId: z.ZodOptional<z.ZodString>;
        email: z.ZodOptional<z.ZodString>;
        name: z.ZodOptional<z.ZodString>;
        role: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>>;
    outcome: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    customFields: z.ZodOptional<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>;
    id: z.ZodString;
}, z.core.$strip>;
export declare const completeActivitySchema: z.ZodObject<{
    id: z.ZodString;
    outcome: z.ZodOptional<z.ZodString>;
    completedAt: z.ZodPreprocess<z.ZodOptional<z.ZodUnion<readonly [z.ZodCoercedDate<unknown>, z.ZodNull]>>, unknown>;
}, z.core.$strip>;
export declare const listActivitiesSchema: z.ZodObject<{
    contactId: z.ZodOptional<z.ZodString>;
    companyId: z.ZodOptional<z.ZodString>;
    dealId: z.ZodOptional<z.ZodString>;
    activityType: z.ZodOptional<z.ZodEnum<{
        custom: "custom";
        email: "email";
        note: "note";
        task: "task";
        call: "call";
        meeting: "meeting";
        linkedin_message: "linkedin_message";
        whatsapp: "whatsapp";
        sms: "sms";
    }>>;
    isCompleted: z.ZodOptional<z.ZodBoolean>;
    scheduledFrom: z.ZodPreprocess<z.ZodOptional<z.ZodUnion<readonly [z.ZodCoercedDate<unknown>, z.ZodNull]>>, unknown>;
    scheduledTo: z.ZodPreprocess<z.ZodOptional<z.ZodUnion<readonly [z.ZodCoercedDate<unknown>, z.ZodNull]>>, unknown>;
    createdById: z.ZodOptional<z.ZodString>;
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    search: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const taskStatusSchema: z.ZodEnum<{
    completed: "completed";
    todo: "todo";
    in_progress: "in_progress";
    cancelled: "cancelled";
}>;
export declare const taskPrioritySchema: z.ZodEnum<{
    low: "low";
    medium: "medium";
    high: "high";
    urgent: "urgent";
}>;
export declare const createTaskSchema: z.ZodObject<{
    title: z.ZodString;
    description: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    status: z.ZodDefault<z.ZodEnum<{
        completed: "completed";
        todo: "todo";
        in_progress: "in_progress";
        cancelled: "cancelled";
    }>>;
    priority: z.ZodDefault<z.ZodEnum<{
        low: "low";
        medium: "medium";
        high: "high";
        urgent: "urgent";
    }>>;
    contactId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    companyId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    dealId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    assignedToId: z.ZodString;
    dueDate: z.ZodPreprocess<z.ZodOptional<z.ZodUnion<readonly [z.ZodCoercedDate<unknown>, z.ZodNull]>>, unknown>;
    reminderAt: z.ZodPreprocess<z.ZodOptional<z.ZodUnion<readonly [z.ZodCoercedDate<unknown>, z.ZodNull]>>, unknown>;
    customFields: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, z.core.$strip>;
export declare const updateTaskSchema: z.ZodObject<{
    title: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    status: z.ZodOptional<z.ZodDefault<z.ZodEnum<{
        completed: "completed";
        todo: "todo";
        in_progress: "in_progress";
        cancelled: "cancelled";
    }>>>;
    priority: z.ZodOptional<z.ZodDefault<z.ZodEnum<{
        low: "low";
        medium: "medium";
        high: "high";
        urgent: "urgent";
    }>>>;
    contactId: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    companyId: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    dealId: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    assignedToId: z.ZodOptional<z.ZodString>;
    dueDate: z.ZodOptional<z.ZodPreprocess<z.ZodOptional<z.ZodUnion<readonly [z.ZodCoercedDate<unknown>, z.ZodNull]>>, unknown>>;
    reminderAt: z.ZodOptional<z.ZodPreprocess<z.ZodOptional<z.ZodUnion<readonly [z.ZodCoercedDate<unknown>, z.ZodNull]>>, unknown>>;
    customFields: z.ZodOptional<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>;
    id: z.ZodString;
}, z.core.$strip>;
export declare const updateTaskStatusSchema: z.ZodObject<{
    id: z.ZodString;
    status: z.ZodEnum<{
        completed: "completed";
        todo: "todo";
        in_progress: "in_progress";
        cancelled: "cancelled";
    }>;
}, z.core.$strip>;
export declare const listTasksSchema: z.ZodObject<{
    contactId: z.ZodOptional<z.ZodString>;
    companyId: z.ZodOptional<z.ZodString>;
    dealId: z.ZodOptional<z.ZodString>;
    assignedToId: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodEnum<{
        completed: "completed";
        todo: "todo";
        in_progress: "in_progress";
        cancelled: "cancelled";
    }>>;
    priority: z.ZodOptional<z.ZodEnum<{
        low: "low";
        medium: "medium";
        high: "high";
        urgent: "urgent";
    }>>;
    dueDateFrom: z.ZodPreprocess<z.ZodOptional<z.ZodUnion<readonly [z.ZodCoercedDate<unknown>, z.ZodNull]>>, unknown>;
    dueDateTo: z.ZodPreprocess<z.ZodOptional<z.ZodUnion<readonly [z.ZodCoercedDate<unknown>, z.ZodNull]>>, unknown>;
    createdById: z.ZodOptional<z.ZodString>;
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    search: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const createNoteSchema: z.ZodObject<{
    content: z.ZodString;
    contactId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    companyId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    dealId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    isPinned: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>;
export declare const updateNoteSchema: z.ZodObject<{
    id: z.ZodString;
    content: z.ZodString;
    isPinned: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>;
export declare const listNotesSchema: z.ZodObject<{
    contactId: z.ZodOptional<z.ZodString>;
    companyId: z.ZodOptional<z.ZodString>;
    dealId: z.ZodOptional<z.ZodString>;
    isPinned: z.ZodOptional<z.ZodBoolean>;
    createdById: z.ZodOptional<z.ZodString>;
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
}, z.core.$strip>;
export declare const createTagSchema: z.ZodObject<{
    name: z.ZodString;
    color: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    description: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, z.core.$strip>;
export declare const updateTagSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    color: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    description: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    id: z.ZodString;
}, z.core.$strip>;
export declare const addTagToEntitySchema: z.ZodObject<{
    entityType: z.ZodEnum<{
        company: "company";
        contact: "contact";
        deal: "deal";
    }>;
    entityId: z.ZodString;
    tagId: z.ZodString;
}, z.core.$strip>;
export declare const removeTagFromEntitySchema: z.ZodObject<{
    entityType: z.ZodEnum<{
        company: "company";
        contact: "contact";
        deal: "deal";
    }>;
    entityId: z.ZodString;
    tagId: z.ZodString;
}, z.core.$strip>;
export declare const listTagsSchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    search: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const assignTagSchema: z.ZodObject<{
    tagId: z.ZodString;
}, z.core.$strip>;
export declare const fieldTypeSchema: z.ZodEnum<{
    number: "number";
    boolean: "boolean";
    url: "url";
    date: "date";
    select: "select";
    user: "user";
    email: "email";
    currency: "currency";
    phone: "phone";
    percentage: "percentage";
    rating: "rating";
    text: "text";
    textarea: "textarea";
    decimal: "decimal";
    datetime: "datetime";
    multiselect: "multiselect";
    file: "file";
    relation: "relation";
}>;
export declare const entityTypeSchema: z.ZodEnum<{
    company: "company";
    contact: "contact";
    deal: "deal";
    activity: "activity";
    task: "task";
}>;
export declare const createCustomFieldDefinitionSchema: z.ZodObject<{
    entityType: z.ZodEnum<{
        company: "company";
        contact: "contact";
        deal: "deal";
        activity: "activity";
        task: "task";
    }>;
    fieldName: z.ZodString;
    fieldLabel: z.ZodString;
    fieldType: z.ZodEnum<{
        number: "number";
        boolean: "boolean";
        url: "url";
        date: "date";
        select: "select";
        user: "user";
        email: "email";
        currency: "currency";
        phone: "phone";
        percentage: "percentage";
        rating: "rating";
        text: "text";
        textarea: "textarea";
        decimal: "decimal";
        datetime: "datetime";
        multiselect: "multiselect";
        file: "file";
        relation: "relation";
    }>;
    description: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    isRequired: z.ZodDefault<z.ZodBoolean>;
    displayOrder: z.ZodDefault<z.ZodNumber>;
    fieldConfig: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    aiConfig: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, z.core.$strip>;
export declare const updateCustomFieldDefinitionSchema: z.ZodObject<{
    entityType: z.ZodOptional<z.ZodEnum<{
        company: "company";
        contact: "contact";
        deal: "deal";
        activity: "activity";
        task: "task";
    }>>;
    fieldName: z.ZodOptional<z.ZodString>;
    fieldLabel: z.ZodOptional<z.ZodString>;
    fieldType: z.ZodOptional<z.ZodEnum<{
        number: "number";
        boolean: "boolean";
        url: "url";
        date: "date";
        select: "select";
        user: "user";
        email: "email";
        currency: "currency";
        phone: "phone";
        percentage: "percentage";
        rating: "rating";
        text: "text";
        textarea: "textarea";
        decimal: "decimal";
        datetime: "datetime";
        multiselect: "multiselect";
        file: "file";
        relation: "relation";
    }>>;
    description: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    isRequired: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
    displayOrder: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    fieldConfig: z.ZodOptional<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>;
    aiConfig: z.ZodOptional<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>;
    id: z.ZodString;
}, z.core.$strip>;
export declare const listCustomFieldDefinitionsSchema: z.ZodObject<{
    entityType: z.ZodOptional<z.ZodEnum<{
        company: "company";
        contact: "contact";
        deal: "deal";
        activity: "activity";
        task: "task";
    }>>;
    isActive: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>;
export declare const createPipelineSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    isDefault: z.ZodDefault<z.ZodBoolean>;
    displayOrder: z.ZodDefault<z.ZodNumber>;
}, z.core.$strip>;
export declare const updatePipelineSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    isDefault: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
    displayOrder: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    id: z.ZodString;
}, z.core.$strip>;
export declare const createPipelineStageSchema: z.ZodObject<{
    pipelineId: z.ZodString;
    name: z.ZodString;
    description: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    probability: z.ZodDefault<z.ZodNumber>;
    displayOrder: z.ZodDefault<z.ZodNumber>;
    color: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    aiConfig: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, z.core.$strip>;
export declare const updatePipelineStageSchema: z.ZodObject<{
    pipelineId: z.ZodOptional<z.ZodString>;
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    probability: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    displayOrder: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    color: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    aiConfig: z.ZodOptional<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>;
    id: z.ZodString;
}, z.core.$strip>;
export declare const reorderStagesSchema: z.ZodObject<{
    pipelineId: z.ZodString;
    stageIds: z.ZodArray<z.ZodString>;
}, z.core.$strip>;
export declare const listPipelinesSchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
}, z.core.$strip>;
export declare const createStageSchema: z.ZodObject<{
    pipelineId: z.ZodString;
    name: z.ZodString;
    description: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    probability: z.ZodDefault<z.ZodNumber>;
    displayOrder: z.ZodDefault<z.ZodNumber>;
    color: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    aiConfig: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, z.core.$strip>;
export declare const updateStageSchema: z.ZodObject<{
    pipelineId: z.ZodOptional<z.ZodString>;
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    probability: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    displayOrder: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
    color: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    aiConfig: z.ZodOptional<z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>>;
    id: z.ZodString;
}, z.core.$strip>;
