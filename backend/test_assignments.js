const { Bug, Project, User, Sprint } = require('./models');

async function test() {
    try {
        const tester = await User.findOne({ where: { username: 'tester' } });
        if (!tester) {
            console.log('Tester user not found');
            return;
        }
        const assignments = await Bug.findAll({
            where: { testerId: tester.id },
            include: [
                { model: Project },
                { model: User, as: 'assignee', attributes: ['username'] }
            ]
        });
        console.log('Assignments count:', assignments.length);
        if (assignments.length > 0) {
            console.log('First Assignment ID:', assignments[0].id);
            console.log('First Assignment Title:', assignments[0].title);
        }
    } catch (error) {
        console.error('ERROR:', error);
    } finally {
        process.exit();
    }
}

test();
