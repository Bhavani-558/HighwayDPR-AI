"""Create the Stage 1 backend foundation tables.

Revision ID: 0001_backend_foundation
Revises:
Create Date: 2026-12-14
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0001_backend_foundation"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "projects",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("project_name", sa.String(length=255), nullable=False),
        sa.Column("highway_number", sa.String(length=64), nullable=True),
        sa.Column("state", sa.String(length=128), nullable=True),
        sa.Column("district", sa.String(length=128), nullable=True),
        sa.Column("section", sa.String(length=255), nullable=True),
        sa.Column("start_chainage", sa.String(length=64), nullable=True),
        sa.Column("end_chainage", sa.String(length=64), nullable=True),
        sa.Column("project_length_km", sa.Numeric(precision=12, scale=3), nullable=True),
        sa.Column("estimated_cost_crore", sa.Numeric(precision=14, scale=2), nullable=True),
        sa.Column("consultant", sa.String(length=255), nullable=True),
        sa.Column("description", sa.String(length=2000), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_projects_project_name", "projects", ["project_name"], unique=False)
    op.create_index("ix_projects_highway_number", "projects", ["highway_number"], unique=False)
    op.create_index("ix_projects_state", "projects", ["state"], unique=False)

    op.create_table(
        "documents",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("project_id", sa.Uuid(), nullable=False),
        sa.Column("filename", sa.String(length=512), nullable=False),
        sa.Column("category", sa.String(length=128), nullable=False),
        sa.Column("file_type", sa.String(length=32), nullable=False),
        sa.Column("file_size", sa.Integer(), nullable=False),
        sa.Column("storage_key", sa.String(length=1024), nullable=False),
        sa.Column("version", sa.Integer(), nullable=False),
        sa.Column("processing_status", sa.String(length=32), nullable=False),
        sa.Column("uploaded_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("file_size >= 0", name="ck_documents_file_size_nonnegative"),
        sa.CheckConstraint("version >= 1", name="ck_documents_version_positive"),
        sa.CheckConstraint(
            "processing_status IN ('pending', 'processing', 'completed', 'failed', 'manual_review_required')",
            name="ck_documents_processing_status",
        ),
        sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_documents_project_uploaded",
        "documents",
        ["project_id", "uploaded_at"],
        unique=False,
    )
    op.create_index(
        "ix_documents_processing_status",
        "documents",
        ["processing_status"],
        unique=False,
    )

    op.create_table(
        "findings",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("project_id", sa.Uuid(), nullable=False),
        sa.Column("title", sa.String(length=255), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("severity", sa.String(length=32), nullable=False),
        sa.Column("status", sa.String(length=32), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint(
            "severity IN ('critical', 'major', 'minor', 'advisory')",
            name="ck_findings_severity",
        ),
        sa.CheckConstraint(
            "status IN ('open', 'under_review', 'confirmed', 'rejected', 'resolved')",
            name="ck_findings_status",
        ),
        sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_findings_project_severity_status",
        "findings",
        ["project_id", "severity", "status"],
        unique=False,
    )

    op.create_table(
        "audit_events",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("project_id", sa.Uuid(), nullable=True),
        sa.Column("action", sa.String(length=128), nullable=False),
        sa.Column("actor", sa.String(length=255), nullable=True),
        sa.Column("entity_type", sa.String(length=128), nullable=False),
        sa.Column("entity_id", sa.String(length=64), nullable=False),
        sa.Column("timestamp", sa.DateTime(timezone=True), nullable=False),
        sa.Column("details", sa.JSON(), nullable=False),
        sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_audit_events_project_timestamp",
        "audit_events",
        ["project_id", "timestamp"],
        unique=False,
    )
    op.create_index(
        "ix_audit_events_entity",
        "audit_events",
        ["entity_type", "entity_id"],
        unique=False,
    )


def downgrade() -> None:
    op.drop_index("ix_audit_events_entity", table_name="audit_events")
    op.drop_index("ix_audit_events_project_timestamp", table_name="audit_events")
    op.drop_table("audit_events")
    op.drop_index("ix_findings_project_severity_status", table_name="findings")
    op.drop_table("findings")
    op.drop_index("ix_documents_processing_status", table_name="documents")
    op.drop_index("ix_documents_project_uploaded", table_name="documents")
    op.drop_table("documents")
    op.drop_index("ix_projects_state", table_name="projects")
    op.drop_index("ix_projects_highway_number", table_name="projects")
    op.drop_index("ix_projects_project_name", table_name="projects")
    op.drop_table("projects")
