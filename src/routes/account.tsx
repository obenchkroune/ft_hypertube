import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { Field, FormError, FormSuccess } from "#/components/auth-form";
import { PictureCropper } from "#/components/picture-cropper";
import { Button, buttonVariants } from "#/components/ui/button";
import { useAppForm } from "#/lib/form-hook";
import { copyFor } from "#/lib/i18n";
import { pictureTypes, readProfilePicture } from "#/lib/profile-picture";
import { type AppLanguage, accountSchema } from "#/lib/user-fields";

export const Route = createFileRoute("/account")({
	beforeLoad: ({ context, location }) => {
		if (!context.session) {
			throw redirect({
				to: "/login",
				search: { redirect: location.pathname },
			});
		}
	},
	loader: ({ context }) =>
		context.queryClient.ensureQueryData(
			context.trpc.account.security.queryOptions(),
		),
	validateSearch: (
		search: Record<string, unknown>,
	): { updated?: "1"; email?: "1" } => {
		const result: { updated?: "1"; email?: "1" } = {};
		if (search.updated === "1") result.updated = "1";
		if (search.email === "1") result.email = "1";
		return result;
	},
	component: AccountPage,
});

function AccountPage() {
	const { session, language, trpc } = Route.useRouteContext();
	const {
		data: { hasPassword },
	} = useSuspenseQuery(trpc.account.security.queryOptions());
	const search = Route.useSearch();
	const copy = copyFor(language);
	const current = session?.user;
	const update = useMutation(
		trpc.account.update.mutationOptions({
			gcTime: 0,
			onSuccess(result) {
				const params = new URLSearchParams({ updated: "1" });
				if (result.emailConfirmationSent) params.set("email", "1");
				window.location.assign(`/account?${params.toString()}`);
			},
		}),
	);
	const form = useAppForm({
		defaultValues: {
			firstName: current?.firstName ?? "",
			lastName: current?.lastName ?? "",
			username: current?.username ?? "",
			email: current?.email ?? "",
			imageUrl: current?.image ?? "",
			preferredLanguage: (current?.preferredLanguage === "fr"
				? "fr"
				: "en") as AppLanguage,
			currentPassword: "",
			newPassword: "",
			confirmPassword: "",
		},
		validators: { onSubmit: accountSchema },
		listeners: {
			onChange: () => {
				if (update.isError) update.reset();
			},
		},
		onSubmit: async ({ value }) => {
			await update.mutateAsync(accountSchema.parse(value));
		},
	});

	const formError = update.error
		? update.error.data?.code === "BAD_REQUEST"
			? update.error.message
			: copy.genericError
		: "";

	const picture = useMutation({
		gcTime: 0,
		networkMode: "always",
		mutationFn: async (file: File) => {
			const bitmap = await readProfilePicture(file);
			if (!bitmap) throw new Error(copy.invalidImage);
			return bitmap;
		},
		onSuccess: () => setPictureError(undefined),
		onError: () => setPictureError(copy.invalidImage),
	});
	function setPictureError(message: string | undefined) {
		form.setFieldMeta("imageUrl", (meta) => ({
			...meta,
			errorMap: { ...meta.errorMap, onChange: message },
		}));
	}
	const { data: bitmap, isPending: processingPicture } = picture;

	function closeCropper() {
		bitmap?.close();
		picture.reset();
	}

	const success =
		search.email === "1"
			? copy.emailChangeSent
			: search.updated === "1"
				? copy.profileSaved
				: "";

	return (
		<section className="rise-in mx-auto w-full max-w-4xl px-5 py-12">
			<h1 className="display-title text-5xl sm:text-7xl">
				{copy.accountTitle}
			</h1>
			<p className="mt-3 text-muted-foreground">{copy.accountBody}</p>
			{bitmap && (
				<PictureCropper
					bitmap={bitmap}
					copy={copy}
					onCancel={closeCropper}
					onApply={(picture) => {
						if (picture) form.setFieldValue("imageUrl", picture);
						else setPictureError(copy.invalidImage);
						closeCropper();
					}}
				/>
			)}
			<form.AppForm>
				<form.FormRoot
					className="mt-10 grid gap-9 [--error-gap:2.25rem]"
					noValidate
				>
					<form.Subscribe selector={(state) => state.isValid}>
						{(valid) => (
							<FormError
								message={formError || (valid ? "" : copy.invalidForm)}
							/>
						)}
					</form.Subscribe>
					<FormSuccess message={success} />
					<section className="grid gap-5">
						<h2 className="flex items-center gap-4 text-xl font-semibold tracking-tight after:h-px after:flex-1 after:bg-linear-to-r after:from-foreground/20 after:to-transparent">
							{copy.personalInfo}
						</h2>
						<form.AppField name="imageUrl">
							{(field) => {
								const error = field.state.meta.errors.length
									? copy.invalidImage
									: undefined;
								return (
									<Field id="picture" label={copy.profilePicture} error={error}>
										<div className="flex items-center gap-4">
											{field.state.value ? (
												<img
													src={field.state.value}
													alt={copy.profilePicture}
													referrerPolicy="no-referrer"
													className="size-20 shrink-0 rounded-full object-cover ring-2 ring-foreground/15"
												/>
											) : (
												<div
													aria-hidden="true"
													className="grid size-20 shrink-0 place-items-center rounded-full bg-primary text-xl font-semibold text-white"
												>
													<form.Subscribe
														selector={(state) =>
															state.values.firstName.slice(0, 1) +
															state.values.lastName.slice(0, 1)
														}
													>
														{(initials) => initials}
													</form.Subscribe>
												</div>
											)}
											<div className="grid min-w-0 flex-1 gap-2">
												<form.Subscribe
													selector={(state) => state.isSubmitting}
												>
													{(isSubmitting) => (
														<>
															<input
																id="picture"
																type="file"
																accept={pictureTypes.join(",")}
																disabled={isSubmitting || processingPicture}
																aria-invalid={!!error}
																aria-describedby={
																	error ? "picture-error" : "picture-hint"
																}
																className="peer sr-only"
																onChange={(event) => {
																	const file = event.currentTarget.files?.[0];
																	event.currentTarget.value = "";
																	if (file) picture.mutate(file);
																}}
															/>
															<label
																htmlFor="picture"
																className={buttonVariants({
																	variant: "outline",
																	size: "sm",
																	className:
																		"cursor-pointer justify-self-start peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-disabled:opacity-50",
																})}
															>
																{copy.choosePicture}
															</label>
														</>
													)}
												</form.Subscribe>
												<p
													id="picture-hint"
													className="text-sm text-muted-foreground"
												>
													{copy.profilePictureHint}
												</p>
											</div>
										</div>
										{field.state.value ? (
											<form.Subscribe selector={(state) => state.isSubmitting}>
												{(isSubmitting) => (
													<Button
														type="button"
														variant="link"
														size="sm"
														className="justify-self-start px-0"
														disabled={isSubmitting || processingPicture}
														onClick={() => {
															form.setFieldValue("imageUrl", "");
														}}
													>
														{copy.removePicture}
													</Button>
												)}
											</form.Subscribe>
										) : null}
									</Field>
								);
							}}
						</form.AppField>
						<div className="grid gap-4">
							<form.AppField name="firstName">
								{(field) => (
									<field.TextField
										label={copy.firstName}
										autoComplete="given-name"
										invalidMessage={copy.invalidName}
									/>
								)}
							</form.AppField>
							<form.AppField name="lastName">
								{(field) => (
									<field.TextField
										label={copy.lastName}
										autoComplete="family-name"
										invalidMessage={copy.invalidName}
									/>
								)}
							</form.AppField>
						</div>
						<form.AppField name="username">
							{(field) => (
								<field.TextField
									label={copy.username}
									autoComplete="username"
									invalidMessage={copy.invalidUsername}
								/>
							)}
						</form.AppField>
						<form.AppField name="email">
							{(field) => (
								<field.TextField
									label={copy.email}
									type="email"
									autoComplete="email"
									invalidMessage={copy.invalidEmail}
								/>
							)}
						</form.AppField>
					</section>
					<section className="grid gap-5">
						<h2 className="flex items-center gap-4 text-xl font-semibold tracking-tight after:h-px after:flex-1 after:bg-linear-to-r after:from-foreground/20 after:to-transparent">
							{copy.preferences}
						</h2>
						<form.AppField name="preferredLanguage">
							{(field) => (
								<field.LanguageField
									copy={copy}
									label={copy.preferredLanguage}
									invalidMessage={copy.invalidForm}
								/>
							)}
						</form.AppField>
					</section>
					<section className="grid gap-5">
						<h2 className="flex items-center gap-4 text-xl font-semibold tracking-tight after:h-px after:flex-1 after:bg-linear-to-r after:from-foreground/20 after:to-transparent">
							{copy.password}
						</h2>
						<p className="-mt-3 text-sm text-muted-foreground">
							{hasPassword ? copy.passwordHint : copy.setPasswordHint}
						</p>
						{hasPassword ? (
							<form.AppField name="currentPassword">
								{(field) => (
									<field.TextField
										label={copy.currentPassword}
										type="password"
										autoComplete="current-password"
										invalidMessage={copy.sessionNotFresh}
									/>
								)}
							</form.AppField>
						) : null}
						<form.AppField name="newPassword">
							{(field) => (
								<field.TextField
									label={copy.newPassword}
									type="password"
									autoComplete="new-password"
									invalidMessage={copy.weakPassword}
								/>
							)}
						</form.AppField>
						<form.AppField name="confirmPassword">
							{(field) => (
								<field.TextField
									label={copy.confirmPassword}
									type="password"
									autoComplete="new-password"
									invalidMessage={copy.passwordsMismatch}
								/>
							)}
						</form.AppField>
					</section>
					<div className="flex flex-wrap items-center gap-5">
						<form.SubmitButton disabled={processingPicture}>
							{copy.saveProfile}
						</form.SubmitButton>
						{current?.username ? (
							<Link
								to="/users/$username"
								params={{ username: current.username }}
								className="text-sm"
							>
								{copy.viewProfile}
							</Link>
						) : null}
					</div>
				</form.FormRoot>
			</form.AppForm>
		</section>
	);
}
