export class AuthController {
  constructor(authService) {
    this.authService = authService;
  }

  register = async (req, res) => {
    const user = await this.authService.register(req.body);
    res.status(201).json(user);
  };

  login = async (req, res) => {
    const hasil = await this.authService.login(req.body);
    res.json(hasil);
  };

  me = async (req, res) => {
    const user = await this.authService.getProfile(req.user.id);
    res.json(user);
  };

  getUser = async (req, res) => {
    const user = await this.authService.getProfile(req.params.id);
    res.json(user);
  };
}
