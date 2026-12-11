"use client";

import { createContext, useContext, type ReactNode } from "react";

type FieldAccess = {
	mode: "staff" | "public";
	editable: ReadonlySet<string>;
};

const FieldAccessContext = createContext<FieldAccess>({
	mode: "staff",
	editable: new Set(),
});

export function FieldAccessProvider({
	mode,
	editable,
	children,
}: {
	mode: "staff" | "public";
	editable: readonly string[];
	children: ReactNode;
}) {
	return (
		<FieldAccessContext.Provider value={{ mode, editable: new Set(editable) }}>
			{children}
		</FieldAccessContext.Provider>
	);
}

export function useFieldAccess() {
	return useContext(FieldAccessContext);
}

export function useIsPublic() {
	return useContext(FieldAccessContext).mode === "public";
}

export function useFieldLocked(name: string) {
	const access = useContext(FieldAccessContext);
	return access.mode === "public" && !access.editable.has(name);
}
