CREATE TABLE IF NOT EXISTS "__EFMigrationsHistory" (
    "MigrationId" character varying(150) NOT NULL,
    "ProductVersion" character varying(32) NOT NULL,
    CONSTRAINT "PK___EFMigrationsHistory" PRIMARY KEY ("MigrationId")
);

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261125223204_InitialCreate') THEN
    CREATE TABLE "EnterpriseTypes" (
        "Id" uuid NOT NULL,
        "Code" character varying(40) NOT NULL,
        "Name" character varying(80) NOT NULL,
        "Description" character varying(300) NOT NULL,
        "DefaultCertificateDays" integer NOT NULL,
        CONSTRAINT "PK_EnterpriseTypes" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261125223204_InitialCreate') THEN
    CREATE TABLE "Plans" (
        "Id" uuid NOT NULL,
        "Name" character varying(50) NOT NULL,
        "MonthlyPriceUsd" numeric(10,2) NOT NULL,
        "MaxUsers" integer,
        "MaxMonthlyOrders" integer,
        CONSTRAINT "PK_Plans" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261125223204_InitialCreate') THEN
    CREATE TABLE "RoleEmployees" (
        "Id" uuid NOT NULL,
        "Name" character varying(30) NOT NULL,
        "Description" text,
        CONSTRAINT "PK_RoleEmployees" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261125223204_InitialCreate') THEN
    CREATE TABLE "Enterprises" (
        "Id" uuid NOT NULL,
        "EnterpriseTypeId" uuid NOT NULL,
        "PlanId" uuid NOT NULL,
        "Name" character varying(120) NOT NULL,
        "LogoUrl" character varying(500),
        "CertificateValidityDays" integer NOT NULL,
        "CreatedAt" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_Enterprises" PRIMARY KEY ("Id"),
        CONSTRAINT "FK_Enterprises_EnterpriseTypes_EnterpriseTypeId" FOREIGN KEY ("EnterpriseTypeId") REFERENCES "EnterpriseTypes" ("Id") ON DELETE RESTRICT,
        CONSTRAINT "FK_Enterprises_Plans_PlanId" FOREIGN KEY ("PlanId") REFERENCES "Plans" ("Id") ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261125223204_InitialCreate') THEN
    CREATE TABLE "Customers" (
        "Id" uuid NOT NULL,
        "FullName" character varying(120) NOT NULL,
        "Phone" character varying(20) NOT NULL,
        "Email" character varying(254),
        "EnterpriseId" uuid NOT NULL,
        CONSTRAINT "PK_Customers" PRIMARY KEY ("Id"),
        CONSTRAINT "AK_Customers_EnterpriseId_Id" UNIQUE ("EnterpriseId", "Id"),
        CONSTRAINT "FK_Customers_Enterprises_EnterpriseId" FOREIGN KEY ("EnterpriseId") REFERENCES "Enterprises" ("Id") ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261125223204_InitialCreate') THEN
    INSERT INTO "EnterpriseTypes" ("Id", "Code", "DefaultCertificateDays", "Description", "Name")
    VALUES ('0192f000-0000-7000-8000-000000000101', 'Workshop', 30, 'Recibe, repara y devuelve equipos', 'Taller de reparación');
    INSERT INTO "EnterpriseTypes" ("Id", "Code", "DefaultCertificateDays", "Description", "Name")
    VALUES ('0192f000-0000-7000-8000-000000000102', 'UsedEquipmentDistributor', 30, 'Compra, revisa, reacondiciona y certifica equipos', 'Distribuidor de equipos usados');
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261125223204_InitialCreate') THEN
    INSERT INTO "Plans" ("Id", "MaxMonthlyOrders", "MaxUsers", "MonthlyPriceUsd", "Name")
    VALUES ('0192f000-0000-7000-8000-000000000201', 200, 50, 1500.0, 'Básico');
    INSERT INTO "Plans" ("Id", "MaxMonthlyOrders", "MaxUsers", "MonthlyPriceUsd", "Name")
    VALUES ('0192f000-0000-7000-8000-000000000202', NULL, 100, 2000.0, 'Profesional');
    INSERT INTO "Plans" ("Id", "MaxMonthlyOrders", "MaxUsers", "MonthlyPriceUsd", "Name")
    VALUES ('0192f000-0000-7000-8000-000000000203', NULL, NULL, 2500.0, 'Taller+');
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261125223204_InitialCreate') THEN
    INSERT INTO "RoleEmployees" ("Id", "Description", "Name")
    VALUES ('0192f000-0000-7000-8000-000000000301', NULL, 'Admin');
    INSERT INTO "RoleEmployees" ("Id", "Description", "Name")
    VALUES ('0192f000-0000-7000-8000-000000000302', NULL, 'Reception');
    INSERT INTO "RoleEmployees" ("Id", "Description", "Name")
    VALUES ('0192f000-0000-7000-8000-000000000303', NULL, 'Technician');
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261125223204_InitialCreate') THEN
    CREATE INDEX "IX_Enterprises_EnterpriseTypeId" ON "Enterprises" ("EnterpriseTypeId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261125223204_InitialCreate') THEN
    CREATE INDEX "IX_Enterprises_PlanId" ON "Enterprises" ("PlanId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261125223204_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_EnterpriseTypes_Code" ON "EnterpriseTypes" ("Code");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261125223204_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_Plans_Name" ON "Plans" ("Name");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261125223204_InitialCreate') THEN
    CREATE UNIQUE INDEX "IX_RoleEmployees_Name" ON "RoleEmployees" ("Name");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261125223204_InitialCreate') THEN
    INSERT INTO "__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261125223204_InitialCreate', '10.0.15');
    END IF;
END $EF$;
COMMIT;

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261125234311_AddEmployees') THEN
    CREATE TABLE "Employees" (
        "Id" uuid NOT NULL,
        "RoleEmployeeId" uuid NOT NULL,
        "FullName" character varying(120) NOT NULL,
        "Email" character varying(254) NOT NULL,
        "PasswordHash" character varying(255) NOT NULL,
        "CreatedAt" timestamp with time zone NOT NULL,
        "EnterpriseId" uuid NOT NULL,
        CONSTRAINT "PK_Employees" PRIMARY KEY ("Id"),
        CONSTRAINT "AK_Employees_EnterpriseId_Id" UNIQUE ("EnterpriseId", "Id"),
        CONSTRAINT "FK_Employees_Enterprises_EnterpriseId" FOREIGN KEY ("EnterpriseId") REFERENCES "Enterprises" ("Id") ON DELETE RESTRICT,
        CONSTRAINT "FK_Employees_RoleEmployees_RoleEmployeeId" FOREIGN KEY ("RoleEmployeeId") REFERENCES "RoleEmployees" ("Id") ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261125234311_AddEmployees') THEN
    CREATE UNIQUE INDEX "IX_Employees_Email" ON "Employees" ("Email");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261125234311_AddEmployees') THEN
    CREATE INDEX "IX_Employees_RoleEmployeeId" ON "Employees" ("RoleEmployeeId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261125234311_AddEmployees') THEN
    INSERT INTO "__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261125234311_AddEmployees', '10.0.15');
    END IF;
END $EF$;
COMMIT;

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126003317_AddEquipment') THEN
    CREATE TABLE "EquipmentCategories" (
        "Id" uuid NOT NULL,
        "Name" character varying(60) NOT NULL,
        "IdentifierLabel" character varying(40) NOT NULL,
        "UsageUnit" character varying(10) NOT NULL,
        "EnterpriseId" uuid NOT NULL,
        CONSTRAINT "PK_EquipmentCategories" PRIMARY KEY ("Id"),
        CONSTRAINT "AK_EquipmentCategories_EnterpriseId_Id" UNIQUE ("EnterpriseId", "Id"),
        CONSTRAINT "CK_EquipmentCategories_UsageUnit" CHECK ("UsageUnit" IN ('Fechas','Horas')),
        CONSTRAINT "FK_EquipmentCategories_Enterprises_EnterpriseId" FOREIGN KEY ("EnterpriseId") REFERENCES "Enterprises" ("Id") ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126003317_AddEquipment') THEN
    CREATE TABLE "Equipment" (
        "Id" uuid NOT NULL,
        "CustomerId" uuid,
        "CategoryId" uuid NOT NULL,
        "Identifier" character varying(60) NOT NULL,
        "Brand" character varying(60) NOT NULL,
        "Model" character varying(60) NOT NULL,
        "CurrentUsage" integer,
        "EnterpriseId" uuid NOT NULL,
        CONSTRAINT "PK_Equipment" PRIMARY KEY ("Id"),
        CONSTRAINT "AK_Equipment_EnterpriseId_Id" UNIQUE ("EnterpriseId", "Id"),
        CONSTRAINT "CK_Equipment_CurrentUsage" CHECK ("CurrentUsage" IS NULL OR "CurrentUsage" >= 0),
        CONSTRAINT "FK_Equipment_Customers_EnterpriseId_CustomerId" FOREIGN KEY ("EnterpriseId", "CustomerId") REFERENCES "Customers" ("EnterpriseId", "Id") ON DELETE RESTRICT,
        CONSTRAINT "FK_Equipment_Enterprises_EnterpriseId" FOREIGN KEY ("EnterpriseId") REFERENCES "Enterprises" ("Id") ON DELETE RESTRICT,
        CONSTRAINT "FK_Equipment_EquipmentCategories_EnterpriseId_CategoryId" FOREIGN KEY ("EnterpriseId", "CategoryId") REFERENCES "EquipmentCategories" ("EnterpriseId", "Id") ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126003317_AddEquipment') THEN
    CREATE INDEX "IX_Equipment_EnterpriseId_CategoryId" ON "Equipment" ("EnterpriseId", "CategoryId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126003317_AddEquipment') THEN
    CREATE INDEX "IX_Equipment_EnterpriseId_CustomerId" ON "Equipment" ("EnterpriseId", "CustomerId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126003317_AddEquipment') THEN
    CREATE UNIQUE INDEX "IX_Equipment_EnterpriseId_Identifier" ON "Equipment" ("EnterpriseId", "Identifier");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126003317_AddEquipment') THEN
    CREATE UNIQUE INDEX "IX_EquipmentCategories_EnterpriseId_Name" ON "EquipmentCategories" ("EnterpriseId", "Name");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126003317_AddEquipment') THEN
    INSERT INTO "__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261126003317_AddEquipment', '10.0.15');
    END IF;
END $EF$;
COMMIT;

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126004612_AddServiceOrders') THEN
    CREATE TABLE "ServiceOrders" (
        "Id" uuid NOT NULL,
        "EquipmentId" uuid NOT NULL,
        "CustomerId" uuid,
        "TechnicianId" uuid,
        "Status" character varying(15) NOT NULL,
        "ReportedIssue" character varying(1000) NOT NULL,
        "ReceivedCondition" character varying(1000),
        "WorkDone" character varying(2000),
        "Notes" character varying(2000),
        "CreatedAt" timestamp with time zone NOT NULL,
        "ClosedAt" timestamp with time zone,
        "EnterpriseId" uuid NOT NULL,
        CONSTRAINT "PK_ServiceOrders" PRIMARY KEY ("Id"),
        CONSTRAINT "AK_ServiceOrders_EnterpriseId_Id" UNIQUE ("EnterpriseId", "Id"),
        CONSTRAINT "CK_ServiceOrders_ClosedAt" CHECK (("Status" = 'Cerrada') = ("ClosedAt" IS NOT NULL)),
        CONSTRAINT "CK_ServiceOrders_Status" CHECK ("Status" IN ('Recibida','EnProceso','Cerrada')),
        CONSTRAINT "FK_ServiceOrders_Customers_EnterpriseId_CustomerId" FOREIGN KEY ("EnterpriseId", "CustomerId") REFERENCES "Customers" ("EnterpriseId", "Id") ON DELETE RESTRICT,
        CONSTRAINT "FK_ServiceOrders_Employees_EnterpriseId_TechnicianId" FOREIGN KEY ("EnterpriseId", "TechnicianId") REFERENCES "Employees" ("EnterpriseId", "Id") ON DELETE RESTRICT,
        CONSTRAINT "FK_ServiceOrders_Enterprises_EnterpriseId" FOREIGN KEY ("EnterpriseId") REFERENCES "Enterprises" ("Id") ON DELETE RESTRICT,
        CONSTRAINT "FK_ServiceOrders_Equipment_EnterpriseId_EquipmentId" FOREIGN KEY ("EnterpriseId", "EquipmentId") REFERENCES "Equipment" ("EnterpriseId", "Id") ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126004612_AddServiceOrders') THEN
    CREATE TABLE "ServiceItems" (
        "Id" uuid NOT NULL,
        "ServiceOrderId" uuid NOT NULL,
        "Kind" character varying(10) NOT NULL,
        "Description" character varying(300) NOT NULL,
        "Quantity" integer NOT NULL,
        "UnitPrice" numeric(12,2) NOT NULL,
        "EnterpriseId" uuid NOT NULL,
        CONSTRAINT "PK_ServiceItems" PRIMARY KEY ("Id"),
        CONSTRAINT "CK_ServiceItems_Kind" CHECK ("Kind" IN ('Trabajo','Repuesto')),
        CONSTRAINT "CK_ServiceItems_Quantity" CHECK ("Quantity" > 0),
        CONSTRAINT "CK_ServiceItems_UnitPrice" CHECK ("UnitPrice" >= 0),
        CONSTRAINT "FK_ServiceItems_Enterprises_EnterpriseId" FOREIGN KEY ("EnterpriseId") REFERENCES "Enterprises" ("Id") ON DELETE RESTRICT,
        CONSTRAINT "FK_ServiceItems_ServiceOrders_EnterpriseId_ServiceOrderId" FOREIGN KEY ("EnterpriseId", "ServiceOrderId") REFERENCES "ServiceOrders" ("EnterpriseId", "Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126004612_AddServiceOrders') THEN
    CREATE INDEX "IX_ServiceItems_EnterpriseId_ServiceOrderId" ON "ServiceItems" ("EnterpriseId", "ServiceOrderId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126004612_AddServiceOrders') THEN
    CREATE INDEX "IX_ServiceOrders_EnterpriseId_CustomerId" ON "ServiceOrders" ("EnterpriseId", "CustomerId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126004612_AddServiceOrders') THEN
    CREATE INDEX "IX_ServiceOrders_EnterpriseId_EquipmentId" ON "ServiceOrders" ("EnterpriseId", "EquipmentId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126004612_AddServiceOrders') THEN
    CREATE INDEX "IX_ServiceOrders_EnterpriseId_Status_CreatedAt" ON "ServiceOrders" ("EnterpriseId", "Status", "CreatedAt");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126004612_AddServiceOrders') THEN
    CREATE INDEX "IX_ServiceOrders_EnterpriseId_TechnicianId" ON "ServiceOrders" ("EnterpriseId", "TechnicianId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126004612_AddServiceOrders') THEN
    INSERT INTO "__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261126004612_AddServiceOrders', '10.0.15');
    END IF;
END $EF$;
COMMIT;

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126010010_AddCertificates') THEN
    CREATE TABLE "Certificates" (
        "Id" uuid NOT NULL,
        "EquipmentId" uuid NOT NULL,
        "ServiceOrderId" uuid,
        "TechnicianId" uuid NOT NULL,
        "Grade" character varying(15) NOT NULL,
        "Score" integer NOT NULL,
        "Observations" character varying(2000),
        "PublicSummary" character varying(500),
        "Status" character varying(15) NOT NULL,
        "VerificationCode" character varying(20) NOT NULL,
        "OwnerCodeHash" character varying(100) NOT NULL,
        "IssuedAt" timestamp with time zone NOT NULL,
        "ExpiresAt" timestamp with time zone NOT NULL,
        "RevokedAt" timestamp with time zone,
        "RevocationReason" character varying(500),
        "EnterpriseId" uuid NOT NULL,
        CONSTRAINT "PK_Certificates" PRIMARY KEY ("Id"),
        CONSTRAINT "AK_Certificates_EnterpriseId_Id" UNIQUE ("EnterpriseId", "Id"),
        CONSTRAINT "CK_Certificates_Expires" CHECK ("ExpiresAt" > "IssuedAt"),
        CONSTRAINT "CK_Certificates_Grade" CHECK ("Grade" IN ('Excelente','Bueno','Regular','Reprobado')),
        CONSTRAINT "CK_Certificates_Revoked" CHECK (("Status" = 'Revocado') = ("RevokedAt" IS NOT NULL)),
        CONSTRAINT "CK_Certificates_Score" CHECK ("Score" BETWEEN 0 AND 100),
        CONSTRAINT "CK_Certificates_Status" CHECK ("Status" IN ('Vigente','Revocado')),
        CONSTRAINT "FK_Certificates_Employees_EnterpriseId_TechnicianId" FOREIGN KEY ("EnterpriseId", "TechnicianId") REFERENCES "Employees" ("EnterpriseId", "Id") ON DELETE RESTRICT,
        CONSTRAINT "FK_Certificates_Enterprises_EnterpriseId" FOREIGN KEY ("EnterpriseId") REFERENCES "Enterprises" ("Id") ON DELETE RESTRICT,
        CONSTRAINT "FK_Certificates_Equipment_EnterpriseId_EquipmentId" FOREIGN KEY ("EnterpriseId", "EquipmentId") REFERENCES "Equipment" ("EnterpriseId", "Id") ON DELETE RESTRICT,
        CONSTRAINT "FK_Certificates_ServiceOrders_EnterpriseId_ServiceOrderId" FOREIGN KEY ("EnterpriseId", "ServiceOrderId") REFERENCES "ServiceOrders" ("EnterpriseId", "Id") ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126010010_AddCertificates') THEN
    CREATE INDEX "IX_Certificates_EnterpriseId_EquipmentId" ON "Certificates" ("EnterpriseId", "EquipmentId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126010010_AddCertificates') THEN
    CREATE INDEX "IX_Certificates_EnterpriseId_ServiceOrderId" ON "Certificates" ("EnterpriseId", "ServiceOrderId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126010010_AddCertificates') THEN
    CREATE INDEX "IX_Certificates_EnterpriseId_TechnicianId" ON "Certificates" ("EnterpriseId", "TechnicianId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126010010_AddCertificates') THEN
    CREATE UNIQUE INDEX "IX_Certificates_EquipmentId" ON "Certificates" ("EquipmentId") WHERE "Status" = 'Vigente';
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126010010_AddCertificates') THEN
    CREATE UNIQUE INDEX "IX_Certificates_VerificationCode" ON "Certificates" ("VerificationCode");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126010010_AddCertificates') THEN
    INSERT INTO "__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261126010010_AddCertificates', '10.0.15');
    END IF;
END $EF$;
COMMIT;

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126011030_AddServiceReminders') THEN
    CREATE TABLE "ServiceReminders" (
        "Id" uuid NOT NULL,
        "EquipmentId" uuid NOT NULL,
        "Reason" character varying(200) NOT NULL,
        "DueDate" date,
        "DueUsage" integer,
        "CreatedAt" timestamp with time zone NOT NULL,
        "EnterpriseId" uuid NOT NULL,
        CONSTRAINT "PK_ServiceReminders" PRIMARY KEY ("Id"),
        CONSTRAINT "AK_ServiceReminders_EnterpriseId_Id" UNIQUE ("EnterpriseId", "Id"),
        CONSTRAINT "CK_ServiceReminders_Due" CHECK ("DueDate" IS NOT NULL OR "DueUsage" IS NOT NULL),
        CONSTRAINT "CK_ServiceReminders_DueUsage" CHECK ("DueUsage" IS NULL OR "DueUsage" > 0),
        CONSTRAINT "FK_ServiceReminders_Enterprises_EnterpriseId" FOREIGN KEY ("EnterpriseId") REFERENCES "Enterprises" ("Id") ON DELETE RESTRICT,
        CONSTRAINT "FK_ServiceReminders_Equipment_EnterpriseId_EquipmentId" FOREIGN KEY ("EnterpriseId", "EquipmentId") REFERENCES "Equipment" ("EnterpriseId", "Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126011030_AddServiceReminders') THEN
    CREATE INDEX "IX_ServiceReminders_EnterpriseId_DueDate" ON "ServiceReminders" ("EnterpriseId", "DueDate");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126011030_AddServiceReminders') THEN
    CREATE INDEX "IX_ServiceReminders_EnterpriseId_EquipmentId" ON "ServiceReminders" ("EnterpriseId", "EquipmentId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126011030_AddServiceReminders') THEN
    INSERT INTO "__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261126011030_AddServiceReminders', '10.0.15');
    END IF;
END $EF$;
COMMIT;

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126014535_AddPaymentsAndSettings') THEN
    CREATE TABLE "CertificateGradeScales" (
        "Id" uuid NOT NULL,
        "Grade" character varying(15) NOT NULL,
        "MinScore" integer NOT NULL,
        "MaxScore" integer NOT NULL,
        "EnterpriseId" uuid NOT NULL,
        CONSTRAINT "PK_CertificateGradeScales" PRIMARY KEY ("Id"),
        CONSTRAINT "CK_GradeScale_Grade" CHECK ("Grade" IN ('Excelente','Bueno','Regular','Reprobado')),
        CONSTRAINT "CK_GradeScale_Range" CHECK ("MinScore" >= 0 AND "MaxScore" <= 100 AND "MinScore" <= "MaxScore"),
        CONSTRAINT "FK_CertificateGradeScales_Enterprises_EnterpriseId" FOREIGN KEY ("EnterpriseId") REFERENCES "Enterprises" ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126014535_AddPaymentsAndSettings') THEN
    CREATE TABLE "Payments" (
        "Id" uuid NOT NULL,
        "ServiceOrderId" uuid NOT NULL,
        "ReceivedByEmployeeId" uuid NOT NULL,
        "Amount" numeric(12,2) NOT NULL,
        "Method" character varying(15) NOT NULL,
        "Reference" character varying(60),
        "PaidAt" timestamp with time zone NOT NULL,
        "EnterpriseId" uuid NOT NULL,
        CONSTRAINT "PK_Payments" PRIMARY KEY ("Id"),
        CONSTRAINT "AK_Payments_EnterpriseId_Id" UNIQUE ("EnterpriseId", "Id"),
        CONSTRAINT "CK_Payments_Amount" CHECK ("Amount" > 0),
        CONSTRAINT "CK_Payments_Method" CHECK ("Method" IN ('Efectivo','Tarjeta','Transferencia')),
        CONSTRAINT "FK_Payments_Employees_EnterpriseId_ReceivedByEmployeeId" FOREIGN KEY ("EnterpriseId", "ReceivedByEmployeeId") REFERENCES "Employees" ("EnterpriseId", "Id") ON DELETE RESTRICT,
        CONSTRAINT "FK_Payments_Enterprises_EnterpriseId" FOREIGN KEY ("EnterpriseId") REFERENCES "Enterprises" ("Id") ON DELETE RESTRICT,
        CONSTRAINT "FK_Payments_ServiceOrders_EnterpriseId_ServiceOrderId" FOREIGN KEY ("EnterpriseId", "ServiceOrderId") REFERENCES "ServiceOrders" ("EnterpriseId", "Id") ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126014535_AddPaymentsAndSettings') THEN
    CREATE UNIQUE INDEX "IX_CertificateGradeScales_EnterpriseId_Grade" ON "CertificateGradeScales" ("EnterpriseId", "Grade");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126014535_AddPaymentsAndSettings') THEN
    CREATE INDEX "IX_Payments_EnterpriseId_PaidAt" ON "Payments" ("EnterpriseId", "PaidAt");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126014535_AddPaymentsAndSettings') THEN
    CREATE INDEX "IX_Payments_EnterpriseId_ReceivedByEmployeeId" ON "Payments" ("EnterpriseId", "ReceivedByEmployeeId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126014535_AddPaymentsAndSettings') THEN
    CREATE INDEX "IX_Payments_EnterpriseId_ServiceOrderId" ON "Payments" ("EnterpriseId", "ServiceOrderId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126014535_AddPaymentsAndSettings') THEN
    INSERT INTO "__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261126014535_AddPaymentsAndSettings', '10.0.15');
    END IF;
END $EF$;
COMMIT;

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126025608_AddReports') THEN
    CREATE TABLE "Reports" (
        "Id" uuid NOT NULL,
        "CertificateId" uuid NOT NULL,
        "ReporterType" character varying(15) NOT NULL,
        "ReporterEnterpriseId" uuid,
        "ReporterName" character varying(120) NOT NULL,
        "ReporterEmail" character varying(254) NOT NULL,
        "ReporterPhone" character varying(30),
        "Reason" character varying(25) NOT NULL,
        "Description" character varying(2000) NOT NULL,
        "Status" character varying(15) NOT NULL,
        "TrackingCode" character varying(20) NOT NULL,
        "Resolution" character varying(2000),
        "ResolvedByEmployeeId" uuid,
        "CreatedAt" timestamp with time zone NOT NULL,
        "ResolvedAt" timestamp with time zone,
        "EnterpriseId" uuid NOT NULL,
        CONSTRAINT "PK_Reports" PRIMARY KEY ("Id"),
        CONSTRAINT "AK_Reports_EnterpriseId_Id" UNIQUE ("EnterpriseId", "Id"),
        CONSTRAINT "CK_Reports_Reason" CHECK ("Reason" IN ('EstadoDistinto','NivelIncorrecto','DatosErroneos','PosibleFalsificacion','Otro')),
        CONSTRAINT "CK_Reports_ReporterType" CHECK ("ReporterType" IN ('Cliente','Distribuidor')),
        CONSTRAINT "CK_Reports_Resolved" CHECK (("Status" IN ('Aceptado','Rechazado')) = ("ResolvedAt" IS NOT NULL)),
        CONSTRAINT "CK_Reports_Status" CHECK ("Status" IN ('Recibido','EnRevision','Aceptado','Rechazado')),
        CONSTRAINT "FK_Reports_Certificates_EnterpriseId_CertificateId" FOREIGN KEY ("EnterpriseId", "CertificateId") REFERENCES "Certificates" ("EnterpriseId", "Id") ON DELETE RESTRICT,
        CONSTRAINT "FK_Reports_Employees_EnterpriseId_ResolvedByEmployeeId" FOREIGN KEY ("EnterpriseId", "ResolvedByEmployeeId") REFERENCES "Employees" ("EnterpriseId", "Id") ON DELETE RESTRICT,
        CONSTRAINT "FK_Reports_Enterprises_EnterpriseId" FOREIGN KEY ("EnterpriseId") REFERENCES "Enterprises" ("Id") ON DELETE RESTRICT,
        CONSTRAINT "FK_Reports_Enterprises_ReporterEnterpriseId" FOREIGN KEY ("ReporterEnterpriseId") REFERENCES "Enterprises" ("Id") ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126025608_AddReports') THEN
    CREATE TABLE "ReportAttachments" (
        "Id" uuid NOT NULL,
        "ReportId" uuid NOT NULL,
        "FileName" character varying(255) NOT NULL,
        "FileKind" character varying(15) NOT NULL,
        "ContentType" character varying(100) NOT NULL,
        "SizeBytes" bigint NOT NULL,
        "StorageKey" character varying(300) NOT NULL,
        "UploadedAt" timestamp with time zone NOT NULL,
        "EnterpriseId" uuid NOT NULL,
        CONSTRAINT "PK_ReportAttachments" PRIMARY KEY ("Id"),
        CONSTRAINT "CK_ReportAttachments_Kind" CHECK ("FileKind" IN ('Foto','PDF','Video','Documento')),
        CONSTRAINT "CK_ReportAttachments_Size" CHECK ("SizeBytes" > 0),
        CONSTRAINT "FK_ReportAttachments_Enterprises_EnterpriseId" FOREIGN KEY ("EnterpriseId") REFERENCES "Enterprises" ("Id") ON DELETE RESTRICT,
        CONSTRAINT "FK_ReportAttachments_Reports_EnterpriseId_ReportId" FOREIGN KEY ("EnterpriseId", "ReportId") REFERENCES "Reports" ("EnterpriseId", "Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126025608_AddReports') THEN
    CREATE INDEX "IX_ReportAttachments_EnterpriseId_ReportId" ON "ReportAttachments" ("EnterpriseId", "ReportId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126025608_AddReports') THEN
    CREATE INDEX "IX_Reports_CertificateId" ON "Reports" ("CertificateId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126025608_AddReports') THEN
    CREATE INDEX "IX_Reports_EnterpriseId_CertificateId" ON "Reports" ("EnterpriseId", "CertificateId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126025608_AddReports') THEN
    CREATE INDEX "IX_Reports_EnterpriseId_ResolvedByEmployeeId" ON "Reports" ("EnterpriseId", "ResolvedByEmployeeId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126025608_AddReports') THEN
    CREATE INDEX "IX_Reports_EnterpriseId_Status" ON "Reports" ("EnterpriseId", "Status");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126025608_AddReports') THEN
    CREATE INDEX "IX_Reports_ReporterEmail_CreatedAt" ON "Reports" ("ReporterEmail", "CreatedAt");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126025608_AddReports') THEN
    CREATE INDEX "IX_Reports_ReporterEnterpriseId" ON "Reports" ("ReporterEnterpriseId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126025608_AddReports') THEN
    CREATE UNIQUE INDEX "IX_Reports_TrackingCode" ON "Reports" ("TrackingCode");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126025608_AddReports') THEN
    INSERT INTO "__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261126025608_AddReports', '10.0.15');
    END IF;
END $EF$;
COMMIT;

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126031203_AddCustomerAccounts') THEN
    ALTER TABLE "Certificates" ADD "OwnerCodeUsedAt" timestamp with time zone;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126031203_AddCustomerAccounts') THEN
    CREATE TABLE "CustomerAccounts" (
        "Id" uuid NOT NULL,
        "Email" character varying(254) NOT NULL,
        "PasswordHash" character varying(100) NOT NULL,
        "FullName" character varying(120) NOT NULL,
        "Phone" character varying(30),
        "CreatedAt" timestamp with time zone NOT NULL,
        "FailedLinkAttempts" integer NOT NULL,
        "LinkLockedUntil" timestamp with time zone,
        CONSTRAINT "PK_CustomerAccounts" PRIMARY KEY ("Id")
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126031203_AddCustomerAccounts') THEN
    CREATE TABLE "CustomerDevices" (
        "Id" uuid NOT NULL,
        "CustomerAccountId" uuid NOT NULL,
        "EquipmentId" uuid NOT NULL,
        "Alias" character varying(60),
        "PurchaseDate" date,
        "Accessories" character varying(300),
        "PublicDescription" character varying(500),
        "PrivateNotes" character varying(2000),
        "ShowInPublicView" boolean NOT NULL,
        "Status" character varying(15) NOT NULL,
        "LinkedAt" timestamp with time zone NOT NULL,
        "TransferCodeHash" character varying(100),
        "TransferExpiresAt" timestamp with time zone,
        CONSTRAINT "PK_CustomerDevices" PRIMARY KEY ("Id"),
        CONSTRAINT "CK_CustomerDevices_Status" CHECK ("Status" IN ('Activo','Transferido')),
        CONSTRAINT "FK_CustomerDevices_CustomerAccounts_CustomerAccountId" FOREIGN KEY ("CustomerAccountId") REFERENCES "CustomerAccounts" ("Id") ON DELETE CASCADE,
        CONSTRAINT "FK_CustomerDevices_Equipment_EquipmentId" FOREIGN KEY ("EquipmentId") REFERENCES "Equipment" ("Id") ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126031203_AddCustomerAccounts') THEN
    CREATE TABLE "CustomerDeviceFiles" (
        "Id" uuid NOT NULL,
        "CustomerDeviceId" uuid NOT NULL,
        "FileName" character varying(255) NOT NULL,
        "FileKind" character varying(15) NOT NULL,
        "ContentType" character varying(100) NOT NULL,
        "SizeBytes" bigint NOT NULL,
        "IsPublic" boolean NOT NULL,
        "StorageKey" character varying(300) NOT NULL,
        "UploadedAt" timestamp with time zone NOT NULL,
        CONSTRAINT "PK_CustomerDeviceFiles" PRIMARY KEY ("Id"),
        CONSTRAINT "CK_CustomerDeviceFiles_Kind" CHECK ("FileKind" IN ('Foto','PDF')),
        CONSTRAINT "CK_CustomerDeviceFiles_PublicPhoto" CHECK (NOT "IsPublic" OR "FileKind" = 'Foto'),
        CONSTRAINT "FK_CustomerDeviceFiles_CustomerDevices_CustomerDeviceId" FOREIGN KEY ("CustomerDeviceId") REFERENCES "CustomerDevices" ("Id") ON DELETE CASCADE
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126031203_AddCustomerAccounts') THEN
    CREATE UNIQUE INDEX "IX_CustomerAccounts_Email" ON "CustomerAccounts" ("Email");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126031203_AddCustomerAccounts') THEN
    CREATE INDEX "IX_CustomerDeviceFiles_CustomerDeviceId" ON "CustomerDeviceFiles" ("CustomerDeviceId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126031203_AddCustomerAccounts') THEN
    CREATE INDEX "IX_CustomerDevices_CustomerAccountId" ON "CustomerDevices" ("CustomerAccountId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126031203_AddCustomerAccounts') THEN
    CREATE UNIQUE INDEX "IX_CustomerDevices_EquipmentId" ON "CustomerDevices" ("EquipmentId") WHERE "Status" = 'Activo';
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261126031203_AddCustomerAccounts') THEN
    INSERT INTO "__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261126031203_AddCustomerAccounts', '10.0.15');
    END IF;
END $EF$;
COMMIT;

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261129070617_AddWorkshopProfile') THEN
    ALTER TABLE "Enterprises" ADD "Address" character varying(200);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261129070617_AddWorkshopProfile') THEN
    ALTER TABLE "Enterprises" ADD "City" character varying(80);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261129070617_AddWorkshopProfile') THEN
    ALTER TABLE "Enterprises" ADD "Description" character varying(500);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261129070617_AddWorkshopProfile') THEN
    ALTER TABLE "Enterprises" ADD "IsListed" boolean NOT NULL DEFAULT FALSE;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261129070617_AddWorkshopProfile') THEN
    ALTER TABLE "Enterprises" ADD "Latitude" double precision;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261129070617_AddWorkshopProfile') THEN
    ALTER TABLE "Enterprises" ADD "Longitude" double precision;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261129070617_AddWorkshopProfile') THEN
    ALTER TABLE "Enterprises" ADD "OpeningHours" character varying(120);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261129070617_AddWorkshopProfile') THEN
    ALTER TABLE "Enterprises" ADD "Phone" character varying(20);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261129070617_AddWorkshopProfile') THEN
    ALTER TABLE "Enterprises" ADD "WhatsApp" character varying(20);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261129070617_AddWorkshopProfile') THEN
    CREATE INDEX "IX_Enterprises_IsListed_City" ON "Enterprises" ("IsListed", "City");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261129070617_AddWorkshopProfile') THEN
    ALTER TABLE "Enterprises" ADD CONSTRAINT "CK_Enterprises_Coordinates" CHECK (("Latitude" IS NULL) = ("Longitude" IS NULL));
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261129070617_AddWorkshopProfile') THEN
    ALTER TABLE "Enterprises" ADD CONSTRAINT "CK_Enterprises_Latitude" CHECK ("Latitude" IS NULL OR "Latitude" BETWEEN -90 AND 90);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261129070617_AddWorkshopProfile') THEN
    ALTER TABLE "Enterprises" ADD CONSTRAINT "CK_Enterprises_Listed" CHECK (NOT "IsListed" OR ("City" IS NOT NULL AND "Address" IS NOT NULL AND "Phone" IS NOT NULL AND "Latitude" IS NOT NULL));
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261129070617_AddWorkshopProfile') THEN
    ALTER TABLE "Enterprises" ADD CONSTRAINT "CK_Enterprises_Longitude" CHECK ("Longitude" IS NULL OR "Longitude" BETWEEN -180 AND 180);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261129070617_AddWorkshopProfile') THEN
    INSERT INTO "__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261129070617_AddWorkshopProfile', '10.0.15');
    END IF;
END $EF$;
COMMIT;

START TRANSACTION;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261203032220_AddBillingAndCustomerProfile') THEN
    ALTER TABLE "Enterprises" ADD "BillingMethod" character varying(15);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261203032220_AddBillingAndCustomerProfile') THEN
    ALTER TABLE "Enterprises" ADD "CardBrand" character varying(20);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261203032220_AddBillingAndCustomerProfile') THEN
    ALTER TABLE "Enterprises" ADD "CardExpMonth" integer;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261203032220_AddBillingAndCustomerProfile') THEN
    ALTER TABLE "Enterprises" ADD "CardExpYear" integer;
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261203032220_AddBillingAndCustomerProfile') THEN
    ALTER TABLE "Enterprises" ADD "CardHolder" character varying(120);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261203032220_AddBillingAndCustomerProfile') THEN
    ALTER TABLE "Enterprises" ADD "CardLast4" character varying(4);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261203032220_AddBillingAndCustomerProfile') THEN
    CREATE TABLE "SubscriptionPayments" (
        "Id" uuid NOT NULL,
        "PlanId" uuid NOT NULL,
        "PlanName" character varying(60) NOT NULL,
        "Period" date NOT NULL,
        "AmountUsd" numeric(12,2) NOT NULL,
        "Method" character varying(15) NOT NULL,
        "CardBrand" character varying(20),
        "CardLast4" character varying(4),
        "Reference" character varying(60),
        "PaidAt" timestamp with time zone NOT NULL,
        "EnterpriseId" uuid NOT NULL,
        CONSTRAINT "PK_SubscriptionPayments" PRIMARY KEY ("Id"),
        CONSTRAINT "CK_SubscriptionPayments_Amount" CHECK ("AmountUsd" >= 0),
        CONSTRAINT "CK_SubscriptionPayments_Last4" CHECK ("CardLast4" IS NULL OR "CardLast4" ~ '^[0-9]{4}$'),
        CONSTRAINT "CK_SubscriptionPayments_Method" CHECK ("Method" IN ('Tarjeta','Transferencia')),
        CONSTRAINT "FK_SubscriptionPayments_Enterprises_EnterpriseId" FOREIGN KEY ("EnterpriseId") REFERENCES "Enterprises" ("Id") ON DELETE RESTRICT,
        CONSTRAINT "FK_SubscriptionPayments_Plans_PlanId" FOREIGN KEY ("PlanId") REFERENCES "Plans" ("Id") ON DELETE RESTRICT
    );
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261203032220_AddBillingAndCustomerProfile') THEN
    ALTER TABLE "Enterprises" ADD CONSTRAINT "CK_Enterprises_BillingMethod" CHECK ("BillingMethod" IS NULL OR "BillingMethod" IN ('Tarjeta','Transferencia'));
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261203032220_AddBillingAndCustomerProfile') THEN
    ALTER TABLE "Enterprises" ADD CONSTRAINT "CK_Enterprises_CardExpMonth" CHECK ("CardExpMonth" IS NULL OR "CardExpMonth" BETWEEN 1 AND 12);
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261203032220_AddBillingAndCustomerProfile') THEN
    ALTER TABLE "Enterprises" ADD CONSTRAINT "CK_Enterprises_CardLast4" CHECK ("CardLast4" IS NULL OR "CardLast4" ~ '^[0-9]{4}$');
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261203032220_AddBillingAndCustomerProfile') THEN
    CREATE UNIQUE INDEX "IX_SubscriptionPayments_EnterpriseId_Period" ON "SubscriptionPayments" ("EnterpriseId", "Period");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261203032220_AddBillingAndCustomerProfile') THEN
    CREATE INDEX "IX_SubscriptionPayments_PlanId" ON "SubscriptionPayments" ("PlanId");
    END IF;
END $EF$;

DO $EF$
BEGIN
    IF NOT EXISTS(SELECT 1 FROM "__EFMigrationsHistory" WHERE "MigrationId" = '20261203032220_AddBillingAndCustomerProfile') THEN
    INSERT INTO "__EFMigrationsHistory" ("MigrationId", "ProductVersion")
    VALUES ('20261203032220_AddBillingAndCustomerProfile', '10.0.15');
    END IF;
END $EF$;
COMMIT;

